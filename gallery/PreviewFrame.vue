<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { readFrameMessage, sendFrameMessage } from './frame-protocol.js';

const props = defineProps({ title: String, config: Object });
const emit = defineEmits(['updated', 'status', 'stage-close']);
const iframe = ref(null);
const offline = typeof window.__PUI_STUDIO_FRAME__ === 'function';
const srcdoc = offline ? window.__PUI_STUDIO_FRAME__() : undefined;

function update() {
  sendFrameMessage(iframe.value?.contentWindow, 'configure', props.config, { opaque: offline });
}
function receive(event) {
  const message = readFrameMessage(event, iframe.value?.contentWindow, { opaque: offline });
  if (!message) return;
  const { kind, payload } = message;
  if (kind === 'ready') update();
  if (kind === 'rendered') emit('status', payload);
  if (kind === 'prop') emit('updated', payload);
  if (kind === 'stage-close') emit('stage-close');
}
onMounted(() => window.addEventListener('message', receive));
onBeforeUnmount(() => window.removeEventListener('message', receive));
watch(() => props.config, update, { flush: 'post' });
</script>

<template>
  <iframe
    ref="iframe"
    :title="title"
    :src="offline ? undefined : './renderer.html'"
    :srcdoc="srcdoc"
    :sandbox="offline ? 'allow-scripts' : undefined"
    @load="update"
  ></iframe>
</template>
