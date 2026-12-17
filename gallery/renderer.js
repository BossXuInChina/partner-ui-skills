import '@workbench/ui-vue3/styles.css';
import '@workbench/ui-vue3/profiles/portal.css';
import '@opentiny/tiny-robot/dist/style.css';
import 'huawei-partner-ai-ui/styles.css';
import 'huawei-partner-portal-ui/styles.css';
import './styles/renderer-stage.css';

import { computed, createApp, defineAsyncComponent, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { WorkbenchButton } from '@workbench/ui-vue3';
import samples from 'gallery:samples';
import examples from 'gallery:examples';
import { assetById, assetTitle } from './catalog.js';
import { configuredProps, overlayIds, propSpecs, readConfig, statesFor, validProp } from './configuration.js';
import { readFrameMessage, sendFrameMessage } from './frame-protocol.js';
import Specimen from './specimens.js';

const officialExamples = Object.fromEntries(Object.entries(examples).map(([id, loader]) =>
  [id, defineAsyncComponent(() => loader().then((example) => example.default))]));

const closedVariantProps = {
  'ai-toast': { modelValue: false },
  'wb-management-form-modal': { modelValue: false },
  'wb-message': { modelValue: false },
  'wb-nested-confirmation': { parentOpen: false, childOpen: false },
};

function applyEnvironment({ theme, valueProfile }) {
  const { dataset } = document.documentElement;
  dataset.theme = theme;
  dataset.wbTheme = theme;
  dataset.wbProfile = valueProfile;
}

const Renderer = defineComponent({
  name: 'ConsumerStudioRenderer',
  setup() {
    const embedded = window.parent !== window;
    const config = shallowRef(embedded ? null : { ...readConfig(new URL(location.href)), view: 'preview', fullscreen: true, revision: 0 });
    const asset = computed(() => assetById(config.value?.id));
    const overlay = computed(() => overlayIds.has(asset.value?.id));
    const variantAsset = computed(() => config.value?.view === 'variants' ? asset.value : null);
    const variants = ref([]);
    const officialStarted = ref(false);
    watch(variantAsset, (entry) => {
      officialStarted.value = false;
      variants.value = entry ? statesFor(entry).map(({ id, label }) => ({
        id,
        label,
        values: {
          ...structuredClone(configuredProps(entry, id)),
          ...(overlay.value ? { modelValue: false } : closedVariantProps[entry.id]),
        },
      })) : [];
    });

    function receive(event) {
      const message = readFrameMessage(event, window.parent);
      if (message?.kind !== 'configure' || !assetById(message.payload?.id)) return;
      config.value = message.payload;
      nextTick(() => sendFrameMessage(window.parent, 'rendered', {
        id: config.value.id, revision: config.value.revision, view: config.value.view,
      }));
    }
    function closeStage(event) {
      if (event.key !== 'Escape' || !config.value?.fullscreen || !embedded) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      sendFrameMessage(window.parent, 'stage-close');
    }
    function change(name, value) {
      const current = config.value;
      if (!validProp(propSpecs(asset.value)[name], value)) return;
      config.value = { ...current, props: { ...current.props, [name]: value } };
      if (embedded && !current.fullscreen) sendFrameMessage(window.parent, 'prop', {
        id: current.id, revision: current.revision, name, value,
      });
    }
    onMounted(() => {
      if (embedded) {
        window.addEventListener('message', receive);
        window.addEventListener('keydown', closeStage, true);
        sendFrameMessage(window.parent, 'ready');
      }
    });
    onBeforeUnmount(() => {
      window.removeEventListener('message', receive);
      window.removeEventListener('keydown', closeStage, true);
    });
    watch(config, (value) => {
      if (value) applyEnvironment(value);
    }, { immediate: true, flush: 'sync' });
    watch(asset, (value) => {
      if (!embedded && value) document.title = `${assetTitle(value)} · 整页预览`;
    }, { immediate: true });

    return () => {
      const entry = asset.value;
      const settings = config.value;
      if (!entry || !settings) return null;
      const showcase = settings.view === 'variants';
      const Official = officialExamples[entry.id];
      const ai = entry.source === 'huawei-partner-ai-ui';
      return h('div', {
        class: [
          'renderer-stage', 'renderer-stage--asset', ai && 'renderer-stage--ai partner-ai-card-theme',
          {
            'renderer-stage--page-preview': overlay.value && !showcase,
            'renderer-stage--standalone': settings.fullscreen,
            'renderer-stage--sample': entry.sample && entry.sampleKind !== '业务片段',
          },
        ],
        'data-rendered-asset': entry.id, 'data-rendered-state': settings.state,
        'data-renderer-view': settings.view,
        'data-wb-theme': ai ? settings.theme : undefined,
      }, [
        entry.sample ? h(samples[entry.id].component, {
          key: entry.id + ':' + settings.revision, ...samples[entry.id].props,
        }) : showcase ? h('div', { class: 'specimen-variants', key: entry.id }, [
          ...variants.value.map((variant) => {
            const heading = `variant-${variant.id}-title`;
            return h('section', {
              key: variant.id, class: 'specimen-variant-card', 'data-variant-state': variant.id, 'aria-labelledby': heading,
            }, [
              h('h2', { id: heading }, variant.label),
              h(Specimen, {
                asset: entry, values: variant.values, theme: settings.theme, variantPreview: true,
                onChange: (name, value) => { variant.values = { ...variant.values, [name]: value }; },
              }),
            ]);
          }),
          Official ? h('section', { class: 'specimen-variant-card', 'aria-label': '正式包便携示例' }, [
            h('h2', entry.previewTitle),
            // The package's message example opens a global notification as soon as it mounts.
            entry.id === 'wb-message' && !officialStarted.value
              ? h(WorkbenchButton, { onClick: () => { officialStarted.value = true; } }, () => '运行示例')
              : h(Official),
          ]) : null,
        ]) : h(Specimen, {
          key: entry.id + ':' + settings.revision, asset: entry, values: settings.props, theme: settings.theme, onChange: change,
        }),
      ]);
    };
  },
});

createApp(Renderer).mount('#app');
