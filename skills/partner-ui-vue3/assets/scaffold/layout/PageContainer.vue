<template>
  <div class="page-container"><slot /></div>
</template>
<style scoped>
.page-container {
  --page-container-edge: var(--wb-shell-edge, 32px);
  box-sizing: border-box;
  width: 100%;
  max-width: calc(var(--wb-shell-max-width, 1856px) + 2 * var(--page-container-edge));
  margin-inline: auto;
  padding-inline: var(--page-container-edge);
}
@media (width < 768px) {
  .page-container {
    --page-container-edge: var(--wb-shell-edge, 16px);
  }
}
</style>
