import '@workbench/ui-vue3/styles.css';
import '@workbench/ui-vue3/profiles/portal.css';
import '@opentiny/tiny-robot/dist/style.css';
import 'huawei-partner-ai-ui/styles.css';
import 'huawei-partner-portal-ui/styles.css';
import './styles/renderer-stage.css';

import { computed, createApp, defineAsyncComponent, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import examples from 'gallery:examples';
import { assetById, assetTitle } from './catalog.js';
import { configuredProps, overlayIds, propSpecs, readConfig, statesFor, validProp } from './configuration.js';
import { readFrameMessage, sendFrameMessage } from './frame-protocol.js';
import PreviewIntro from './PreviewIntro.vue';
import PreviewStatePicker from './PreviewStatePicker.vue';
import Specimen from './specimens.js';

const officialExamples = Object.fromEntries(Object.entries(examples).map(([id, loader]) =>
  [id, defineAsyncComponent(() => loader().then((example) => example.default))]));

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
    const variant = ref('');
    const variantValues = ref({});
    const states = computed(() => asset.value ? statesFor(asset.value) : []);
    const overlay = computed(() => overlayIds.has(asset.value?.id));

    function selectVariant(id) {
      if (!asset.value) return;
      variant.value = id;
      const values = configuredProps(asset.value, id);
      if (overlayIds.has(asset.value.id)) values.modelValue = false;
      variantValues.value = values;
    }
    watch(asset, () => selectVariant(states.value[0]?.id), { immediate: true });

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

    const intro = (entry) => h(PreviewIntro, {
      title: assetTitle(entry), authorityLabel: `v${entry.version}`, authorityTone: 'approved',
      scopeLabel: entry.publicImport.exportName, description: entry.summary || '',
    });

    return () => {
      const entry = asset.value;
      const settings = config.value;
      if (!entry || !settings) return null;
      const showcase = settings.view === 'variants';
      const showIntro = !settings.fullscreen && (!overlay.value || showcase);
      const Official = officialExamples[entry.id];
      const ai = entry.source === 'huawei-partner-ai-ui';
      return h('div', {
        class: [
          'renderer-stage', 'renderer-stage--asset', ai && 'renderer-stage--ai partner-ai-card-theme',
          {
            'renderer-stage--page-preview': overlay.value && !showcase,
            'renderer-stage--standalone': settings.fullscreen,
          },
        ],
        'data-rendered-asset': entry.id, 'data-rendered-state': settings.state,
        'data-renderer-view': settings.view,
        'data-wb-theme': ai ? settings.theme : undefined,
      }, [
        showIntro ? intro(entry) : null,
        showcase ? h('div', { class: 'specimen-variants', key: entry.id }, [
          h(PreviewStatePicker, {
            id: 'variant-states', label: '可复现的变体与状态',
            options: states.value.map(({ id, label }) => ({ value: id, label })),
            modelValue: variant.value, 'onUpdate:modelValue': selectVariant,
          }),
          h('section', { class: 'specimen-variant-card', 'aria-label': '当前变体' }, [
            h(Specimen, {
              key: variant.value, asset: entry,
              values: variantValues.value, theme: settings.theme,
              onChange: (name, value) => { variantValues.value = { ...variantValues.value, [name]: value }; },
            }),
          ]),
          Official ? h('section', { class: 'specimen-variant-card', 'aria-label': '正式包便携示例' }, [
            h('h2', entry.previewTitle),
            h(Official),
          ]) : null,
        ]) : h(Specimen, {
          key: entry.id + ':' + settings.revision, asset: entry, values: settings.props, theme: settings.theme, onChange: change,
        }),
      ]);
    };
  },
});

createApp(Renderer).mount('#app');
