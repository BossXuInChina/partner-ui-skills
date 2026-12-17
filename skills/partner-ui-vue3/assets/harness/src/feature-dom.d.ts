import 'vue';

declare module 'vue' {
  interface ComponentCustomProps {
    dataPuiGap?: string;
  }
  interface HTMLAttributes {
    [key: `data-${string}`]: string | number | boolean | undefined;
  }
}
