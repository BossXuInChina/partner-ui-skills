import type { VNode, VNodeProps, AllowedComponentProps, ComponentCustomProps } from 'vue';
import type { WorkbenchUiRegistry } from './contracts/ui-contracts/src/index.js';
import type {
  FollowupRow,
  FollowupMember,
  ReadonlyField,
  StaticField,
  TransactionStageItem,
  TableRow,
  TableRowKey,
  TableRowGroup,
  TableColumn,
  TableSort,
  TableAction,
  TableCellScope,
  TableHeaderScope,
  TableSelection,
  TableColumnWidths,
  TableColumnWidthChange,
  TableColumnFilters,
  TableColumnFilterChange,
  FormRule,
  FormValidation,
  AvatarSize,
  AvatarColor,
  AvatarGroupLayout,
  AvatarGroupItem,
  CardAction,
  CardFooter,
  MetricItem,
  QuickAppItem,
  CardActionEvent,
  QuickAppActivateEvent,
  TabsHeaderItem,
  FilterChipItem,
  PolicyLinkItem,
  InfoListItem,
  CertificationDetailsData,
  EventCalendarEvent,
} from './contracts/ui-vue3/types/public-contracts.js';
export type * from './contracts/ui-vue3/types/public-contracts.js';
export declare const workbenchVue3Registry: WorkbenchUiRegistry;
export interface WorkbenchCardProps {
  "variant"?: "display-white" | "display-tinted" | "operation" | "navigation";
  "size"?: "s" | "m" | "l" | "xl" | "xxl" | "xxxl";
  "href"?: string;
  "target"?: string;
  "rel"?: string;
}
export interface WorkbenchCardSlots {
  "header"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCard: {
  new (): {
    $props: WorkbenchCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCardSlots;
    $emit: {};
  };
};
export interface WorkbenchCardGridProps {
  "showGrid"?: boolean;
}
export interface WorkbenchCardGridSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCardGrid: {
  new (): {
    $props: WorkbenchCardGridProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCardGridSlots;
    $emit: {};
  };
};
export interface WorkbenchLinkProps {
  "href": string;
  "target"?: string;
  "rel"?: string;
  "disabled"?: boolean;
  "onClick"?: (...args: [event: MouseEvent]) => unknown;
}
export interface WorkbenchLinkSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchLink: {
  new (): {
    $props: WorkbenchLinkProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchLinkSlots;
    $emit: {
      (event: "click", ...args: [event: MouseEvent]): void;
    };
  };
};
export interface WorkbenchTagProps {
  "label": string | number;
  "variant"?: "basic" | "status-subtle" | "status-dot" | "category" | "corner" | "status-primary";
  "size"?: "small" | "medium" | "large";
  "status"?: "waiting" | "info" | "success" | "warning" | "alert" | "error" | "none";
  "categoryIndex"?: number;
  "cornerTone"?: "new" | "hot" | "discount" | "off";
  "placement"?: "top-left" | "top-right";
  "action"?: "none" | "add" | "remove";
  "showFull"?: boolean;
  "interactive"?: boolean;
  "selected"?: boolean;
  "disabled"?: boolean;
  "onSelect"?: (...args: unknown[]) => unknown;
  "onAdd"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTagSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTag: {
  new (): {
    $props: WorkbenchTagProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTagSlots;
    $emit: {
      (event: "select", ...args: unknown[]): void;
      (event: "add", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchDropdownProps {
  "size"?: "small" | "default" | "large";
  "triggerType"?: "button" | "text" | "icon";
  "textIntent"?: "action" | "drilldown";
  "textLayout"?: "container" | "inline";
  "panelWidth"?: "auto" | "min" | "max";
  "items": unknown[];
  "radioValues"?: Record<string, unknown>;
  "checkboxValues"?: unknown[];
  "disabled"?: boolean;
  "open"?: boolean;
  "ariaLabel"?: string;
  "onAction"?: (...args: unknown[]) => unknown;
  "onUpdate:radio"?: (...args: unknown[]) => unknown;
  "onUpdate:checked"?: (...args: unknown[]) => unknown;
  "onUpdate:open"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDropdownSlots {
  "trigger"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchDropdown: {
  new (): {
    $props: WorkbenchDropdownProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDropdownSlots;
    $emit: {
      (event: "action", ...args: unknown[]): void;
      (event: "update:radio", ...args: unknown[]): void;
      (event: "update:checked", ...args: unknown[]): void;
      (event: "update:open", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchBreadcrumbProps {
  "items"?: unknown[];
  "collapseThreshold"?: number;
  "ariaLabel"?: string;
  "onNavigate"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchBreadcrumbSlots {
}
export declare const WorkbenchBreadcrumb: {
  new (): {
    $props: WorkbenchBreadcrumbProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchBreadcrumbSlots;
    $emit: {
      (event: "navigate", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchPaginationProps {
  "variant"?: "default" | "full" | "simple";
  "total": number;
  "modelValue"?: number;
  "pageSize"?: number;
  "pageSizeOptions"?: unknown[];
  "middlePageCount"?: number;
  "simpleMode"?: "click" | "select" | "input";
  "simpleEditable"?: boolean;
  "disabled"?: boolean;
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:pageSize"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onPageSizeChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchPaginationSlots {
}
export declare const WorkbenchPagination: {
  new (): {
    $props: WorkbenchPaginationProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchPaginationSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:pageSize", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "page-size-change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTabsProps {
  "modelValue": string | number;
  "items": unknown[];
  "variant"?: "basic" | "divider" | "rail" | "segment";
  "size"?: "small" | "large";
  "align"?: "start" | "center";
  "ariaLabel"?: string;
  "addable"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onAdd"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTabsSlots {
  "tab"?: (scope: Record<string, unknown>) => VNode[];
  "panel"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTabs: {
  new (): {
    $props: WorkbenchTabsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTabsSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "add", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchButtonRadioGroupProps {
  "modelValue": string | number;
  "items": unknown[];
  "size"?: "small" | "large";
  "ariaLabel"?: string;
  "fill"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchButtonRadioGroupSlots {
  "item"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchButtonRadioGroup: {
  new (): {
    $props: WorkbenchButtonRadioGroupProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchButtonRadioGroupSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchCarouselProps {
  "modelValue"?: number;
  "items"?: unknown[];
  "ariaLabel"?: string;
  "disabled"?: boolean;
  "autoplay"?: boolean;
  "contentMotion"?: boolean;
  "showNavigation"?: boolean;
  "indicatorPlacement"?: "overlay" | "below";
  "transitionStyle"?: "fade" | "slide";
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCarouselSlots {
  "slide"?: (scope: Record<string, unknown>) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCarousel: {
  new (): {
    $props: WorkbenchCarouselProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCarouselSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchPopoverProps {
  "placement"?: "top-start" | "top" | "top-end" | "right-start" | "right" | "right-end" | "bottom-start" | "bottom" | "bottom-end" | "left-start" | "left" | "left-end";
  "title"?: string;
  "open"?: boolean;
  "disabled"?: boolean;
  "ariaLabel"?: string;
  "onUpdate:open"?: (...args: [value: boolean]) => unknown;
}
export interface WorkbenchPopoverSlots {
  "trigger"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchPopover: {
  new (): {
    $props: WorkbenchPopoverProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchPopoverSlots;
    $emit: {
      (event: "update:open", ...args: [value: boolean]): void;
    };
  };
};
export interface WorkbenchNumberCountProps {
  "modelValue"?: number;
  "step"?: number;
  "min"?: number;
  "max"?: number;
  "disabled"?: boolean;
  "name"?: string;
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchNumberCountSlots {
}
export declare const WorkbenchNumberCount: {
  new (): {
    $props: WorkbenchNumberCountProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchNumberCountSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchRatingProps {
  "modelValue"?: number;
  "max"?: number;
  "step"?: number;
  "disabled"?: boolean;
  "name"?: string;
  "ariaLabel"?: string;
  "ariaDescribedby"?: string;
  "invalid"?: boolean;
  "readOnly"?: boolean;
  "descriptionMode"?: "none" | "text" | "numeric" | "per-star";
  "descriptionPlacement"?: "right" | "bottom";
  "descriptions"?: unknown[];
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchRatingSlots {
}
export declare const WorkbenchRating: {
  new (): {
    $props: WorkbenchRatingProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchRatingSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchSliderProps {
  "modelValue"?: number | unknown[];
  "min"?: number;
  "max"?: number;
  "step"?: number;
  "type"?: "continuous" | "discrete";
  "range"?: boolean;
  "disabled"?: boolean;
  "name"?: string;
  "ariaLabel"?: string;
  "ariaDescribedby"?: string;
  "invalid"?: boolean;
  "showValue"?: boolean;
  "showTicks"?: boolean;
  "showTickLabels"?: boolean;
  "tickLabelMode"?: "all" | "endpoints";
  "showInput"?: boolean;
  "wideInput"?: boolean;
  "unit"?: string;
  "tickLabels"?: unknown[] | Record<string, unknown>;
  "showTooltip"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchSliderSlots {
}
export declare const WorkbenchSlider: {
  new (): {
    $props: WorkbenchSliderProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSliderSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchSwitchProps {
  "modelValue"?: boolean;
  "disabled"?: boolean;
  "loading"?: boolean;
  "name"?: string;
  "value"?: string;
  "label"?: string;
  "ariaLabel"?: string;
  "ariaDescribedby"?: string;
  "invalid"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchSwitchSlots {
}
export declare const WorkbenchSwitch: {
  new (): {
    $props: WorkbenchSwitchProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSwitchSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchAlertProps {
  "modelValue"?: boolean;
  "type"?: "info" | "success" | "warning" | "danger" | "critical" | "error";
  "message": string;
  "linkLabel"?: string;
  "linkHref"?: string;
  "showIcon"?: boolean;
  "showClose"?: boolean;
  "checkboxLabel"?: string;
  "checkboxChecked"?: boolean;
  "surface"?: "semantic" | "neutral";
  "placement"?: "product" | "global" | "page" | "card" | "dialog";
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:checkboxChecked"?: (...args: unknown[]) => unknown;
  "onLink"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchAlertSlots {
}
export declare const WorkbenchAlert: {
  new (): {
    $props: WorkbenchAlertProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchAlertSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:checkboxChecked", ...args: unknown[]): void;
      (event: "link", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchLoadingProps {
  "size"?: number;
  "inverse"?: boolean;
  "label"?: string;
  "ariaLabel"?: string;
}
export interface WorkbenchLoadingSlots {
}
export declare const WorkbenchLoading: {
  new (): {
    $props: WorkbenchLoadingProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchLoadingSlots;
    $emit: {};
  };
};
export interface WorkbenchSkeletonProps {
  "variant"?: "title-text" | "text" | "media-text" | "item-text" | "hero-text";
  "showTitle"?: boolean;
  "lines"?: number;
  "animated"?: boolean;
  "label"?: string;
}
export interface WorkbenchSkeletonSlots {
}
export declare const WorkbenchSkeleton: {
  new (): {
    $props: WorkbenchSkeletonProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSkeletonSlots;
    $emit: {};
  };
};
export interface WorkbenchMessageProps {
  "modelValue"?: boolean;
  "type"?: "info" | "success" | "warning" | "danger" | "critical" | "error" | "loading";
  "message": string;
  "messageKey"?: string | number;
  "linkLabel"?: string;
  "linkHref"?: string;
  "checkboxLabel"?: string;
  "checkboxChecked"?: boolean;
  "showIcon"?: boolean;
  "showClose"?: boolean;
  "placement"?: "global" | "dialog";
  "autoClose"?: number;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:checkboxChecked"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
  "onLink"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchMessageSlots {
}
export declare const WorkbenchMessage: {
  new (): {
    $props: WorkbenchMessageProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchMessageSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:checkboxChecked", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
      (event: "link", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchNotificationProps {
  "items"?: unknown[];
  "surface"?: "default" | "subtle";
  "duration"?: number;
  "onDismiss"?: (...args: unknown[]) => unknown;
  "onLink"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchNotificationSlots {
}
export declare const WorkbenchNotification: {
  new (): {
    $props: WorkbenchNotificationProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchNotificationSlots;
    $emit: {
      (event: "dismiss", ...args: unknown[]): void;
      (event: "link", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchFeedbackDialogProps {
  "modelValue"?: boolean;
  "type"?: "info" | "success" | "warning" | "danger" | "critical" | "error";
  "title": string;
  "message": string;
  "showIcon"?: boolean;
  "checkboxLabel"?: string;
  "checkboxChecked"?: boolean;
  "primaryAction": Record<string, unknown>;
  "secondaryAction"?: Record<string, unknown> | null;
  "pending"?: boolean;
  "actionHandler"?: ((...args: never[]) => unknown);
  "beforeClose"?: ((...args: never[]) => unknown);
  "showGrid"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:checkboxChecked"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
  "onActionError"?: (...args: unknown[]) => unknown;
  "onCloseError"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchFeedbackDialogSlots {
}
export declare const WorkbenchFeedbackDialog: {
  new (): {
    $props: WorkbenchFeedbackDialogProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFeedbackDialogSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:checkboxChecked", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
      (event: "action-error", ...args: unknown[]): void;
      (event: "close-error", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchPopconfirmProps {
  "placement"?: "top-start" | "top" | "top-end" | "right-start" | "right" | "right-end" | "bottom-start" | "bottom" | "bottom-end" | "left-start" | "left" | "left-end";
  "open"?: boolean;
  "disabled"?: boolean;
  "type"?: "info" | "warning" | "danger" | "critical" | "error";
  "showIcon"?: boolean;
  "showCancel"?: boolean;
  "title": string;
  "message"?: string;
  "confirmText"?: string;
  "cancelText"?: string;
  "confirmDisabled"?: boolean;
  "cancelDisabled"?: boolean;
  "pending"?: boolean;
  "beforeConfirm"?: ((...args: never[]) => unknown);
  "onUpdate:open"?: (...args: [value: boolean]) => unknown;
  "onConfirm"?: (...args: []) => unknown;
  "onCancel"?: (...args: []) => unknown;
  "onConfirmError"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchPopconfirmSlots {
  "trigger"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchPopconfirm: {
  new (): {
    $props: WorkbenchPopconfirmProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchPopconfirmSlots;
    $emit: {
      (event: "update:open", ...args: [value: boolean]): void;
      (event: "confirm", ...args: []): void;
      (event: "cancel", ...args: []): void;
      (event: "confirm-error", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchFloatingButtonProps {
  "variant"?: "single" | "group";
  "items"?: unknown[];
  "expanded"?: boolean;
  "ratings"?: Record<string, unknown>;
  "defaultVisibleCount"?: number;
  "showBackToTop"?: boolean;
  "ariaLabel"?: string;
  "onUpdate:expanded"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
  "onBackToTop"?: (...args: unknown[]) => unknown;
  "onRatingChange"?: (...args: unknown[]) => unknown;
  "onUpdate:ratings"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchFloatingButtonSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchFloatingButton: {
  new (): {
    $props: WorkbenchFloatingButtonProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFloatingButtonSlots;
    $emit: {
      (event: "update:expanded", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
      (event: "back-to-top", ...args: unknown[]): void;
      (event: "rating-change", ...args: unknown[]): void;
      (event: "update:ratings", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTooltipProps {
  "content"?: string;
  "placement"?: "top-start" | "top" | "top-end" | "right-start" | "right" | "right-end" | "bottom-start" | "bottom" | "bottom-end" | "left-start" | "left" | "left-end";
  "open"?: boolean;
  "disabled"?: boolean;
  "overflowOnly"?: boolean;
  "showArrow"?: boolean;
  "onUpdate:open"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTooltipSlots {
  "trigger"?: (scope: Record<string, unknown>) => VNode[];
  "content"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTooltip: {
  new (): {
    $props: WorkbenchTooltipProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTooltipSlots;
    $emit: {
      (event: "update:open", ...args: unknown[]): void;
    };
  };
};
export interface GlobalMessageStackProps {
  "items"?: unknown[];
  "autoClose"?: number;
  "onDismiss"?: (...args: unknown[]) => unknown;
  "onLink"?: (...args: unknown[]) => unknown;
  "onCheckbox"?: (...args: unknown[]) => unknown;
}
export interface GlobalMessageStackSlots {
}
export declare const GlobalMessageStack: {
  new (): {
    $props: GlobalMessageStackProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: GlobalMessageStackSlots;
    $emit: {
      (event: "dismiss", ...args: unknown[]): void;
      (event: "link", ...args: unknown[]): void;
      (event: "checkbox", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchSkeletonBlockProps {
  "radius"?: "sm" | "lg";
  "animated"?: boolean;
  "label"?: string;
}
export interface WorkbenchSkeletonBlockSlots {
}
export declare const WorkbenchSkeletonBlock: {
  new (): {
    $props: WorkbenchSkeletonBlockProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSkeletonBlockSlots;
    $emit: {};
  };
};
export interface WorkbenchBadgeProps {
  "variant"?: "dot" | "number";
  "value"?: number;
  "ariaLabel"?: string;
  "hidden"?: boolean;
  "placement"?: "corner" | "inline";
}
export interface WorkbenchBadgeSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchBadge: {
  new (): {
    $props: WorkbenchBadgeProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchBadgeSlots;
    $emit: {};
  };
};
export interface WorkbenchFormProps {
  "title": string;
  "titleVisible"?: boolean;
  "model": Record<string, unknown>;
  "density"?: "comfortable" | "compact";
  "mode"?: "readonly" | "editable" | "mixed";
  "labelPosition"?: "top" | "left";
  "labelWidth"?: string;
  "disabled"?: boolean;
  "singleLine"?: boolean;
  "showGrid"?: boolean;
  "onSubmit"?: (...args: [value: {model: Record<string, unknown>}]) => unknown;
  "onInvalid"?: (...args: [value: FormValidation]) => unknown;
}
export interface WorkbenchFormSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchForm: {
  new (): {
    $props: WorkbenchFormProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFormSlots;
    $emit: {
      (event: "submit", ...args: [value: {model: Record<string, unknown>}]): void;
      (event: "invalid", ...args: [value: FormValidation]): void;
    };
    validate(): Promise<FormValidation>;
    resetValidation(): void;
    focusFirstInvalid(): void;
    submit(event?: Event): Promise<FormValidation | undefined>;
  };
};
export interface WorkbenchFormItemProps {
  "prop"?: string;
  "modelValue"?: unknown;
  "required"?: boolean;
  "hint"?: string;
  "labelPosition"?: "top" | "left";
  "labelWidth"?: string;
  "label": string;
  "mode"?: "" | "readonly" | "editable";
  "size"?: "" | "s" | "base" | "m" | "l" | "xl";
  "rules"?: FormRule[];
  "validateStatus"?: "" | "error";
  "message"?: string;
  "formatter"?: ((...args: never[]) => unknown);
}
export interface WorkbenchFormItemSlots {
  "readonly"?: (scope: Record<string, unknown>) => VNode[];
  "readonly-actions"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchFormItem: {
  new (): {
    $props: WorkbenchFormItemProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFormItemSlots;
    $emit: {};
    validate(trigger?: string): {prop: string; status: '' | 'error'; message: string};
    reset(): void;
    focus(): void;
    readonly status: '' | 'error';
  };
};
export interface WorkbenchFormGroupProps {
  "label"?: string;
  "nested"?: boolean;
}
export interface WorkbenchFormGroupSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchFormGroup: {
  new (): {
    $props: WorkbenchFormGroupProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFormGroupSlots;
    $emit: {};
  };
};
export interface WorkbenchTableProps {
  "title"?: string;
  "caption"?: string;
  "ariaLabel"?: string;
  "columns": TableColumn[];
  "rows"?: TableRow[];
  "rowKey": string | ((row: TableRow) => TableRowKey);
  "rowGroup"?: TableRowGroup | null;
  "selectedRowKeys"?: TableRowKey[];
  "sort"?: TableSort;
  "page"?: number;
  "pageSize"?: number;
  "pageSizeOptions"?: number[];
  "total"?: number | null;
  "loading"?: boolean;
  "errorMessage"?: string;
  "emptyKind"?: "initial" | "filtered";
  "selectable"?: boolean;
  "selectionFixed"?: boolean;
  "actionsFixed"?: boolean;
  "expandable"?: boolean;
  "expandedRowKeys"?: TableRowKey[];
  "isRowExpandable"?: (row: TableRow) => boolean;
  "isRowSelectable"?: (row: TableRow, index: number) => boolean;
  "rowActions"?: TableAction[] | ((row: TableRow) => TableAction[]);
  "striped"?: boolean;
  "resizable"?: boolean;
  "columnWidths"?: TableColumnWidths;
  "columnFilters"?: TableColumnFilters;
  "onUpdate:selectedRowKeys"?: (...args: [value: TableRowKey[]]) => unknown;
  "onSelectionChange"?: (...args: [value: TableSelection]) => unknown;
  "onUpdate:sort"?: (...args: [value: TableSort]) => unknown;
  "onSortChange"?: (...args: [value: TableSort]) => unknown;
  "onColumnFilter"?: (...args: [value: {key: string; column: TableColumn; source: 'header'}]) => unknown;
  "onUpdate:columnFilters"?: (...args: [value: TableColumnFilters]) => unknown;
  "onColumnFilterChange"?: (...args: [value: TableColumnFilterChange]) => unknown;
  "onUpdate:page"?: (...args: [value: number]) => unknown;
  "onPageChange"?: (...args: [value: number]) => unknown;
  "onUpdate:pageSize"?: (...args: [value: number]) => unknown;
  "onPageSizeChange"?: (...args: [value: number]) => unknown;
  "onUpdate:expandedRowKeys"?: (...args: [value: TableRowKey[]]) => unknown;
  "onExpandChange"?: (...args: [value: {row: TableRow; rowKey: TableRowKey; expanded: boolean}]) => unknown;
  "onRowAction"?: (...args: [value: {row: TableRow; rowKey: TableRowKey; action: TableAction; source: string}]) => unknown;
  "onRetry"?: (...args: []) => unknown;
  "onUpdate:columnWidths"?: (...args: [value: TableColumnWidths]) => unknown;
  "onColumnWidthChange"?: (...args: [value: TableColumnWidthChange]) => unknown;
}
export interface WorkbenchTableSlots {
  "toolbar-leading"?: (scope: Record<string, unknown>) => VNode[];
  "toolbar-actions"?: (scope: Record<string, unknown>) => VNode[];
  "error"?: (scope: Record<string, unknown>) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
  "row-actions"?: (scope: Record<string, unknown>) => VNode[];
  "expanded-content"?: (scope: Record<string, unknown>) => VNode[];
  "expanded-actions"?: (scope: Record<string, unknown>) => VNode[];
  "batch-actions"?: (scope: Record<string, unknown>) => VNode[];
  [name: `header-${string}`]: (scope: TableHeaderScope) => VNode[];
  [name: `cell-${string}`]: (scope: TableCellScope) => VNode[];
}
export declare const WorkbenchTable: {
  new (): {
    $props: WorkbenchTableProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTableSlots;
    $emit: {
      (event: "update:selectedRowKeys", ...args: [value: TableRowKey[]]): void;
      (event: "selection-change", ...args: [value: TableSelection]): void;
      (event: "update:sort", ...args: [value: TableSort]): void;
      (event: "sort-change", ...args: [value: TableSort]): void;
      (event: "column-filter", ...args: [value: {key: string; column: TableColumn; source: 'header'}]): void;
      (event: "update:columnFilters", ...args: [value: TableColumnFilters]): void;
      (event: "column-filter-change", ...args: [value: TableColumnFilterChange]): void;
      (event: "update:page", ...args: [value: number]): void;
      (event: "page-change", ...args: [value: number]): void;
      (event: "update:pageSize", ...args: [value: number]): void;
      (event: "page-size-change", ...args: [value: number]): void;
      (event: "update:expandedRowKeys", ...args: [value: TableRowKey[]]): void;
      (event: "expand-change", ...args: [value: {row: TableRow; rowKey: TableRowKey; expanded: boolean}]): void;
      (event: "row-action", ...args: [value: {row: TableRow; rowKey: TableRowKey; action: TableAction; source: string}]): void;
      (event: "retry", ...args: []): void;
      (event: "update:columnWidths", ...args: [value: TableColumnWidths]): void;
      (event: "column-width-change", ...args: [value: TableColumnWidthChange]): void;
    };
    resetColumnWidths(key?: string): void;
  };
};
export interface WorkbenchDataToolbarProps {
  "variant"?: "title" | "compact" | "complex";
  "title"?: string;
  "viewMode"?: "table" | "list" | "card";
  "filterTags"?: unknown[];
  "filterResultText"?: string;
  "advancedFilterExpanded"?: boolean;
  "refreshing"?: boolean;
  "fullscreen"?: boolean;
  "showAdvancedFilter"?: boolean;
  "showViewSwitch"?: boolean;
  "onUpdate:viewMode"?: (...args: unknown[]) => unknown;
  "onViewChange"?: (...args: unknown[]) => unknown;
  "onUpdate:advancedFilterExpanded"?: (...args: unknown[]) => unknown;
  "onFilterConfirm"?: (...args: unknown[]) => unknown;
  "onFilterCancel"?: (...args: unknown[]) => unknown;
  "onFilterRemove"?: (...args: unknown[]) => unknown;
  "onFilterReset"?: (...args: unknown[]) => unknown;
  "onRefresh"?: (...args: unknown[]) => unknown;
  "onSettings"?: (...args: unknown[]) => unknown;
  "onFullscreenChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDataToolbarSlots {
  "secondary-actions"?: (scope: Record<string, unknown>) => VNode[];
  "primary-action"?: (scope: Record<string, unknown>) => VNode[];
  "additional-actions"?: (scope: Record<string, unknown>) => VNode[];
  "search"?: (scope: Record<string, unknown>) => VNode[];
  "advanced-filter-form"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchDataToolbar: {
  new (): {
    $props: WorkbenchDataToolbarProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDataToolbarSlots;
    $emit: {
      (event: "update:viewMode", ...args: unknown[]): void;
      (event: "view-change", ...args: unknown[]): void;
      (event: "update:advancedFilterExpanded", ...args: unknown[]): void;
      (event: "filter-confirm", ...args: unknown[]): void;
      (event: "filter-cancel", ...args: unknown[]): void;
      (event: "filter-remove", ...args: unknown[]): void;
      (event: "filter-reset", ...args: unknown[]): void;
      (event: "refresh", ...args: unknown[]): void;
      (event: "settings", ...args: unknown[]): void;
      (event: "fullscreen-change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTopNavProps {
  "mode"?: "portal" | "workbench";
  "userState"?: "guest" | "authenticated";
  "alignment"?: "edges" | "centered";
  "compactMode"?: "auto" | "mobile" | "desktop";
  "brandTitle"?: string;
  "activeTab"?: string;
  "currentSite"?: string;
  "showSiteSwitcher"?: boolean;
  "currentLanguage"?: string;
  "tabs"?: unknown[];
  "sites"?: unknown[];
  "languages"?: unknown[];
  "userMenuItems"?: unknown[];
  "tabMenus"?: Record<string, unknown>;
  "actions"?: unknown[] | null;
  "onUpdate:activeTab"?: (...args: unknown[]) => unknown;
  "onSelectSite"?: (...args: unknown[]) => unknown;
  "onSelectLanguage"?: (...args: unknown[]) => unknown;
  "onSelectUserAction"?: (...args: unknown[]) => unknown;
  "onSelectTabEntry"?: (...args: unknown[]) => unknown;
  "onNavigate"?: (...args: unknown[]) => unknown;
  "onSearch"?: (...args: unknown[]) => unknown;
  "onNotification"?: (...args: unknown[]) => unknown;
  "onLogin"?: (...args: unknown[]) => unknown;
  "onRegister"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTopNavSlots {
}
export declare const WorkbenchTopNav: {
  new (): {
    $props: WorkbenchTopNavProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTopNavSlots;
    $emit: {
      (event: "update:activeTab", ...args: unknown[]): void;
      (event: "select-site", ...args: unknown[]): void;
      (event: "select-language", ...args: unknown[]): void;
      (event: "select-user-action", ...args: unknown[]): void;
      (event: "select-tab-entry", ...args: unknown[]): void;
      (event: "navigate", ...args: unknown[]): void;
      (event: "search", ...args: unknown[]): void;
      (event: "notification", ...args: unknown[]): void;
      (event: "login", ...args: unknown[]): void;
      (event: "register", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchButtonProps {
  "appearance"?: "primary" | "secondary" | "text" | "icon";
  "variant"?: "default" | "dashed";
  "size"?: string;
  "textLayout"?: "inline" | "container";
  "iconLayout"?: "inline" | "container";
  "disabled"?: boolean;
  "intent"?: "action" | "drilldown";
  "drilldown"?: "more" | "expand" | "collapse";
  "ariaLabel"?: string;
  "previewState"?: string;
  onClick?: (event: MouseEvent) => unknown;
}
export interface WorkbenchButtonSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchButton: {
  new (): {
    $props: WorkbenchButtonProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchButtonSlots;
    $emit: {};
  };
};
export interface WorkbenchCheckboxProps {
  "modelValue"?: boolean;
  "indeterminate"?: boolean;
  "disabled"?: boolean;
  "hover"?: boolean;
  "label"?: string;
  "ariaLabel"?: string;
  "description"?: string;
  "noWrap"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:indeterminate"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCheckboxSlots {
}
export declare const WorkbenchCheckbox: {
  new (): {
    $props: WorkbenchCheckboxProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCheckboxSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:indeterminate", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchCollapseProps {
}
export interface WorkbenchCollapseSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCollapse: {
  new (): {
    $props: WorkbenchCollapseProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCollapseSlots;
    $emit: {};
  };
};
export interface WorkbenchDrawerProps {
  "modelValue"?: boolean;
  "title": string;
  "placement"?: "right" | "bottom";
  "modal"?: boolean;
  "panelSize"?: string | number;
  "closeOnMask"?: boolean;
  "closeOnEsc"?: boolean;
  "actions"?: unknown[];
  "beforeClose"?: ((...args: never[]) => unknown);
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDrawerSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchDrawer: {
  new (): {
    $props: WorkbenchDrawerProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDrawerSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
    };
    requestClose(reason?: string): Promise<boolean>;
  };
};
export interface WorkbenchInputProps {
  "modelValue"?: string;
  "type"?: string;
  "size"?: "28" | "32";
  "placeholder"?: string;
  "resizable"?: boolean;
  "required"?: boolean;
  "disabled"?: boolean;
  "name"?: string;
  "ariaLabel"?: string;
  "state"?: string;
  "maxLength"?: number;
  "validate"?: (value: string) => string;
  "prefixValue"?: string;
  "prefixPlaceholder"?: string;
  "prefixOptions"?: unknown[];
  "prefixDisabled"?: boolean;
  "showPrefixIcon"?: boolean;
  "suffixDisabled"?: boolean;
  "showSuffixIcon"?: boolean;
  "unit"?: string;
  "unitFilterLabel"?: string;
  "unitOptions"?: unknown[];
  "showTrailingIcon"?: boolean;
  "onUpdate:modelValue"?: (...args: [value: string]) => unknown;
  "onUpdate:unit"?: (...args: [value: string]) => unknown;
  "onUpdate:prefixValue"?: (...args: [value: string]) => unknown;
  "onValidation"?: (...args: [value: {valid: boolean; message: string}]) => unknown;
}
export interface WorkbenchInputSlots {
  "prefix-icon"?: (scope: Record<string, unknown>) => VNode[];
  "trailing-icon"?: (scope: Record<string, unknown>) => VNode[];
  "suffix-icon"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchInput: {
  new (): {
    $props: WorkbenchInputProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchInputSlots;
    $emit: {
      (event: "update:modelValue", ...args: [value: string]): void;
      (event: "update:unit", ...args: [value: string]): void;
      (event: "update:prefixValue", ...args: [value: string]): void;
      (event: "validation", ...args: [value: {valid: boolean; message: string}]): void;
    };
    validate(): boolean;
    focus(): void;
  };
};
export interface WorkbenchModalProps {
  "modelValue"?: boolean;
  "title": string;
  "ariaDescribedby"?: string;
  "size"?: "s" | "m" | "l" | "xl";
  "readonly"?: boolean;
  "topNavigationHeight"?: string | number;
  "closeOnMask"?: boolean;
  "closeOnEsc"?: boolean;
  "actions"?: unknown[];
  "beforeClose"?: ((...args: never[]) => unknown);
  "showGrid"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchModalSlots {
  "close-icon"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchModal: {
  new (): {
    $props: WorkbenchModalProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchModalSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
    };
    requestClose(reason?: string): Promise<boolean>;
  };
};
export interface WorkbenchRadioProps {
  "modelValue"?: string;
  "value": string;
  "name": string;
  "disabled"?: boolean;
  "hover"?: boolean;
  "label"?: string;
  "ariaLabel"?: string;
  "description"?: string;
  "noWrap"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchRadioSlots {
}
export declare const WorkbenchRadio: {
  new (): {
    $props: WorkbenchRadioProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchRadioSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchScrollbarProps {
  "label": string;
  "describedby"?: string;
  "axis"?: string;
  "size"?: string;
  "state"?: string;
  "trackInsets"?: Record<string, unknown>;
}
export interface WorkbenchScrollbarSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchScrollbar: {
  new (): {
    $props: WorkbenchScrollbarProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchScrollbarSlots;
    $emit: {};
    viewport: HTMLElement | null | undefined;
    measure(): void;
  };
};
export interface WorkbenchSearchProps {
  "conditions"?: unknown[];
  "fields"?: unknown[];
  "wrapConditions"?: boolean;
  "helpText"?: string;
  "modelValue"?: string;
  "searchIconPosition"?: "left" | "right";
  "variant"?: "outlined" | "filled";
  "appearance"?: "standard" | "global";
  "type"?: string;
  "placeholder"?: string;
  "disabled"?: boolean;
  "prefixDisabled"?: boolean;
  "suffixDisabled"?: boolean;
  "showPrefixIcon"?: boolean;
  "showSuffixIcon"?: boolean;
  "previewState"?: string;
  "filterValue"?: string;
  "filterOptions"?: unknown[];
  "prefixValue"?: string;
  "suffixValue"?: string;
  "prefixOptions"?: unknown[];
  "suffixOptions"?: unknown[];
  "showPanel"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:filterValue"?: (...args: unknown[]) => unknown;
  "onUpdate:prefixValue"?: (...args: unknown[]) => unknown;
  "onUpdate:suffixValue"?: (...args: unknown[]) => unknown;
  "onSearch"?: (...args: unknown[]) => unknown;
  "onClear"?: (...args: unknown[]) => unknown;
  "onFilterChange"?: (...args: unknown[]) => unknown;
  "onUpdate:conditions"?: (...args: unknown[]) => unknown;
  "onConditionChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchSearchSlots {
  "prefix-icon"?: (scope: Record<string, unknown>) => VNode[];
  "filter-icon"?: (scope: Record<string, unknown>) => VNode[];
  "suffix-icon"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchSearch: {
  new (): {
    $props: WorkbenchSearchProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSearchSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:filterValue", ...args: unknown[]): void;
      (event: "update:prefixValue", ...args: unknown[]): void;
      (event: "update:suffixValue", ...args: unknown[]): void;
      (event: "search", ...args: unknown[]): void;
      (event: "clear", ...args: unknown[]): void;
      (event: "filter-change", ...args: unknown[]): void;
      (event: "update:conditions", ...args: unknown[]): void;
      (event: "condition-change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchSelectProps {
  "modelValue"?: unknown[];
  "multiple"?: boolean;
  "label"?: string;
  "required"?: boolean;
  "state"?: string;
  "showPanel"?: boolean;
  "options": unknown[];
  "teleportPanel"?: boolean;
  "panelClass"?: string;
  "placeholder"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchSelectSlots {
}
export declare const WorkbenchSelect: {
  new (): {
    $props: WorkbenchSelectProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSelectSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchCollapseItemProps {
  "title": string;
  "showIcon"?: boolean;
  "actionLabel"?: string;
  "actionDisabled"?: boolean;
  "onAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCollapseItemSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCollapseItem: {
  new (): {
    $props: WorkbenchCollapseItemProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCollapseItemSlots;
    $emit: {
      (event: "action", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchCompanyProfileShellProps {
  "primaryItems": unknown[];
  "secondaryItems"?: unknown[];
  "secondaryParent"?: string;
  "initialPrimary"?: string;
  "initialSecondary"?: string;
  "navigation": Record<string, unknown>;
  "breadcrumbs"?: unknown[];
  "identity": Record<string, unknown>;
  "primaryLabel"?: string;
  "secondaryLabel"?: string;
  "contentLabel"?: string;
  "contentClass"?: string | unknown[] | Record<string, unknown> | ((...args: never[]) => unknown);
  "onUpdate:primary"?: (...args: unknown[]) => unknown;
  "onUpdate:secondary"?: (...args: unknown[]) => unknown;
  "onNavigationAction"?: (...args: unknown[]) => unknown;
  "onBreadcrumbNavigate"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCompanyProfileShellSlots {
  "secondary-content"?: (scope: Record<string, unknown>) => VNode[];
  "primary-content"?: (scope: Record<string, unknown>) => VNode[];
  "hint"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchCompanyProfileShell: {
  new (): {
    $props: WorkbenchCompanyProfileShellProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCompanyProfileShellSlots;
    $emit: {
      (event: "update:primary", ...args: unknown[]): void;
      (event: "update:secondary", ...args: unknown[]): void;
      (event: "navigation-action", ...args: unknown[]): void;
      (event: "breadcrumb-navigate", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchDraftListFilterProps {
  "fieldCount"?: number;
  "applyLabel"?: string;
  "resetLabel"?: string;
  "onApply"?: (...args: unknown[]) => unknown;
  "onReset"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDraftListFilterSlots {
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchDraftListFilter: {
  new (): {
    $props: WorkbenchDraftListFilterProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDraftListFilterSlots;
    $emit: {
      (event: "apply", ...args: unknown[]): void;
      (event: "reset", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchManagementFormModalProps {
  "modelValue"?: boolean;
  "title": string;
  "size"?: "m" | "l";
  "contentClass"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchManagementFormModalSlots {
  "notice"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "supplement"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchManagementFormModal: {
  new (): {
    $props: WorkbenchManagementFormModalProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchManagementFormModalSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTableActionsSelectionProps {
  "caption"?: string;
  "columns": unknown[];
  "rows": unknown[];
  "selectedIds": unknown[];
  "rowKey"?: string | ((...args: never[]) => unknown);
  "sort"?: Record<string, unknown> | null;
  "page"?: number;
  "pageSize"?: number;
  "total"?: number | null;
  "selectionFixed"?: boolean;
  "actionsFixed"?: boolean;
  "rowActions"?: unknown[] | ((...args: never[]) => unknown);
  "onUpdate:selectedIds"?: (...args: unknown[]) => unknown;
  "onSelectionChange"?: (...args: unknown[]) => unknown;
  "onUpdate:sort"?: (...args: unknown[]) => unknown;
  "onSortChange"?: (...args: unknown[]) => unknown;
  "onColumnFilter"?: (...args: unknown[]) => unknown;
  "onUpdate:page"?: (...args: unknown[]) => unknown;
  "onPageChange"?: (...args: unknown[]) => unknown;
  "onUpdate:pageSize"?: (...args: unknown[]) => unknown;
  "onPageSizeChange"?: (...args: unknown[]) => unknown;
  "onRowAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTableActionsSelectionSlots {
  "toolbar-leading"?: (scope: Record<string, unknown>) => VNode[];
  "toolbar-actions"?: (scope: Record<string, unknown>) => VNode[];
  "row-actions"?: (scope: Record<string, unknown>) => VNode[];
  [name: `cell-${string}`]: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTableActionsSelection: {
  new (): {
    $props: WorkbenchTableActionsSelectionProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTableActionsSelectionSlots;
    $emit: {
      (event: "update:selectedIds", ...args: unknown[]): void;
      (event: "selection-change", ...args: unknown[]): void;
      (event: "update:sort", ...args: unknown[]): void;
      (event: "sort-change", ...args: unknown[]): void;
      (event: "column-filter", ...args: unknown[]): void;
      (event: "update:page", ...args: unknown[]): void;
      (event: "page-change", ...args: unknown[]): void;
      (event: "update:pageSize", ...args: unknown[]): void;
      (event: "page-size-change", ...args: unknown[]): void;
      (event: "row-action", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchNestedConfirmationProps {
  "parentOpen": boolean;
  "childOpen": boolean;
  "parentTitle": string;
  "childTitle": string;
  "parentSize"?: string;
  "childSize"?: string;
  "parentBusy"?: boolean;
  "childBusy"?: boolean;
  "onRequestCloseParent"?: (...args: unknown[]) => unknown;
  "onRequestCloseChild"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchNestedConfirmationSlots {
  "parent"?: (scope: Record<string, unknown>) => VNode[];
  "parent-footer"?: (scope: Record<string, unknown>) => VNode[];
  "child"?: (scope: Record<string, unknown>) => VNode[];
  "child-footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchNestedConfirmation: {
  new (): {
    $props: WorkbenchNestedConfirmationProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchNestedConfirmationSlots;
    $emit: {
      (event: "request-close-parent", ...args: unknown[]): void;
      (event: "request-close-child", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchIconProps {
  "name": string;
  "size"?: number | string;
  "color"?: string;
  "colorSplit"?: Record<string, unknown> | null;
  "label"?: string;
}
export interface WorkbenchIconSlots {
}
export declare const WorkbenchIcon: {
  new (): {
    $props: WorkbenchIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchIconSlots;
    $emit: {};
  };
};
export interface WorkbenchSystemIconProps {
  "name": string;
  "size"?: number | string;
  "color"?: string;
  "label"?: string;
}
export interface WorkbenchSystemIconSlots {
}
export declare const WorkbenchSystemIcon: {
  new (): {
    $props: WorkbenchSystemIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSystemIconSlots;
    $emit: {};
  };
};
export interface WorkbenchStatusIconProps {
  "name": string;
  "size"?: number | string;
  "label"?: string;
}
export interface WorkbenchStatusIconSlots {
}
export declare const WorkbenchStatusIcon: {
  new (): {
    $props: WorkbenchStatusIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchStatusIconSlots;
    $emit: {};
  };
};
export interface WorkbenchFileIconProps {
  "name"?: string;
  "type"?: string;
  "filename"?: string;
  "size"?: number | string;
  "label"?: string;
}
export interface WorkbenchFileIconSlots {
}
export declare const WorkbenchFileIcon: {
  new (): {
    $props: WorkbenchFileIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFileIconSlots;
    $emit: {};
  };
};
export interface WorkbenchEmptyIconProps {
  "name"?: string;
  "type"?: string;
  "size"?: number | string;
  "label"?: string;
}
export interface WorkbenchEmptyIconSlots {
}
export declare const WorkbenchEmptyIcon: {
  new (): {
    $props: WorkbenchEmptyIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchEmptyIconSlots;
    $emit: {};
  };
};
export interface WorkbenchPedestalIconProps {
  "name": string;
  "label"?: string;
  "size"?: number;
}
export interface WorkbenchPedestalIconSlots {
}
export declare const WorkbenchPedestalIcon: {
  new (): {
    $props: WorkbenchPedestalIconProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchPedestalIconSlots;
    $emit: {};
  };
};
export interface WorkbenchEmptyStateProps {
  "type"?: "no-data" | "no-results" | "network-error" | "load-failed" | "forbidden" | "removed" | "expired" | "coming-soon";
  "level"?: "local" | "card" | "page";
  "size"?: "auto" | "small" | "default" | "large";
  "locale"?: "zh-CN" | "en-US";
  "title"?: string;
  "description"?: string;
  "primaryText"?: string;
  "secondaryText"?: string;
  "retry"?: boolean;
  "busy"?: boolean;
  "live"?: "off" | "polite";
  "onRetry"?: (...args: unknown[]) => unknown;
  "onPrimary"?: (...args: unknown[]) => unknown;
  "onSecondary"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchEmptyStateSlots {
  "illustration"?: (scope: Record<string, unknown>) => VNode[];
  "title"?: (scope: Record<string, unknown>) => VNode[];
  "description"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchEmptyState: {
  new (): {
    $props: WorkbenchEmptyStateProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchEmptyStateSlots;
    $emit: {
      (event: "retry", ...args: unknown[]): void;
      (event: "primary", ...args: unknown[]): void;
      (event: "secondary", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchSideNavigationProps {
  "title"?: string;
  "topToggle"?: boolean;
  "width"?: string;
  "panelMode"?: "flyout" | "popup" | "columns";
  "panelDensity"?: "small" | "default" | "large";
  "showFlyoutIcons"?: boolean;
  "showDivider"?: boolean;
  "ariaLabel"?: string;
  "items"?: unknown[];
  "collapsed"?: boolean;
  "activeItem"?: string;
  "expandedItems"?: unknown[];
  "panelItemId"?: string;
  "panelExpandAll"?: boolean;
  "collapsible"?: boolean;
  "onUpdate:collapsed"?: (...args: unknown[]) => unknown;
  "onUpdate:activeItem"?: (...args: unknown[]) => unknown;
  "onUpdate:expandedItems"?: (...args: unknown[]) => unknown;
  "onUpdate:panelItemId"?: (...args: unknown[]) => unknown;
  "onSelect"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchSideNavigationSlots {
}
export declare const WorkbenchSideNavigation: {
  new (): {
    $props: WorkbenchSideNavigationProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSideNavigationSlots;
    $emit: {
      (event: "update:collapsed", ...args: unknown[]): void;
      (event: "update:activeItem", ...args: unknown[]): void;
      (event: "update:expandedItems", ...args: unknown[]): void;
      (event: "update:panelItemId", ...args: unknown[]): void;
      (event: "select", ...args: unknown[]): void;
    };
    toggle(): void;
    closePanel(restoreFocus?: boolean): void;
  };
};
export interface WorkbenchStepsProps {
  "items": unknown[];
  "modelValue"?: number;
  "current"?: number;
  "variant"?: string;
  "size"?: string;
  "compactEdges"?: boolean;
  "nodeType"?: string;
  "readonly"?: boolean;
  "disabled"?: boolean;
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchStepsSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "title"?: (scope: Record<string, unknown>) => VNode[];
  "description"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchSteps: {
  new (): {
    $props: WorkbenchStepsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchStepsSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchFooterProps {
  "alignment"?: "edges" | "centered";
  "copyright"?: string;
  "registration"?: Record<string, unknown>;
  "links"?: unknown[];
  "disabled"?: boolean;
  "onSelect"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchFooterSlots {
  "copyright"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchFooter: {
  new (): {
    $props: WorkbenchFooterProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFooterSlots;
    $emit: {
      (event: "select", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTreeProps {
  "items"?: unknown[];
  "modelValue"?: string | number;
  "expandedKeys"?: unknown[];
  "defaultExpandedKeys"?: unknown[];
  "checkedKeys"?: unknown[];
  "defaultCheckedKeys"?: unknown[];
  "title"?: string;
  "titleIcon"?: string;
  "showCount"?: boolean;
  "searchable"?: boolean;
  "search"?: string;
  "placeholder"?: string;
  "checkable"?: boolean;
  "checkStrictly"?: boolean;
  "showLine"?: boolean;
  "showIcons"?: boolean;
  "editable"?: boolean;
  "showActions"?: boolean;
  "disabled"?: boolean;
  "label"?: string;
  "emptyText"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:expandedKeys"?: (...args: unknown[]) => unknown;
  "onUpdate:checkedKeys"?: (...args: unknown[]) => unknown;
  "onUpdate:search"?: (...args: unknown[]) => unknown;
  "onSelect"?: (...args: unknown[]) => unknown;
  "onExpand"?: (...args: unknown[]) => unknown;
  "onCheck"?: (...args: unknown[]) => unknown;
  "onRename"?: (...args: unknown[]) => unknown;
  "onDelete"?: (...args: unknown[]) => unknown;
  "onMore"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTreeSlots {
  "title-actions"?: (scope: Record<string, unknown>) => VNode[];
  "label"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTree: {
  new (): {
    $props: WorkbenchTreeProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTreeSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:expandedKeys", ...args: unknown[]): void;
      (event: "update:checkedKeys", ...args: unknown[]): void;
      (event: "update:search", ...args: unknown[]): void;
      (event: "select", ...args: unknown[]): void;
      (event: "expand", ...args: unknown[]): void;
      (event: "check", ...args: unknown[]): void;
      (event: "rename", ...args: unknown[]): void;
      (event: "delete", ...args: unknown[]): void;
      (event: "more", ...args: unknown[]): void;
    };
    focus(): Promise<void>;
    startEdit(key: string | number): void;
  };
};
export interface WorkbenchTimelineProps {
  "items"?: unknown[];
  "nodeType"?: "dot" | "icon";
  "label"?: string;
  "layout"?: "standard" | "compact";
}
export interface WorkbenchTimelineSlots {
  "node"?: (scope: Record<string, unknown>) => VNode[];
  "time"?: (scope: Record<string, unknown>) => VNode[];
  "image"?: (scope: Record<string, unknown>) => VNode[];
  "title"?: (scope: Record<string, unknown>) => VNode[];
  "description"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTimeline: {
  new (): {
    $props: WorkbenchTimelineProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTimelineSlots;
    $emit: {};
  };
};
export interface WorkbenchTransferProps {
  "items"?: unknown[];
  "modelValue"?: unknown[];
  "defaultValue"?: unknown[];
  "checkedKeys"?: Record<string, unknown>;
  "defaultCheckedKeys"?: Record<string, unknown>;
  "mode"?: "manual" | "auto";
  "titles"?: unknown[];
  "searchable"?: boolean;
  "pagination"?: boolean;
  "pageSize"?: number;
  "defaultExpandedKeys"?: unknown[];
  "disabled"?: boolean;
  "label"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:checkedKeys"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onCheck"?: (...args: unknown[]) => unknown;
  "onSearch"?: (...args: unknown[]) => unknown;
  "onPageChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTransferSlots {
  "item"?: (scope: Record<string, unknown>) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTransfer: {
  new (): {
    $props: WorkbenchTransferProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTransferSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:checkedKeys", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "check", ...args: unknown[]): void;
      (event: "search", ...args: unknown[]): void;
      (event: "page-change", ...args: unknown[]): void;
    };
    move(side: 'source' | 'target', requested?: (string | number)[]): void;
  };
};
export interface WorkbenchTransferPanelProps {
  "items": unknown[];
  "title": string;
  "side": string;
  "mode": string;
  "checkedKeys": unknown[];
  "disabled"?: boolean;
  "searchable"?: boolean;
  "pagination"?: boolean;
  "pageSize"?: number;
  "defaultExpandedKeys"?: unknown[];
  "onCheck"?: (...args: unknown[]) => unknown;
  "onMove"?: (...args: unknown[]) => unknown;
  "onSearch"?: (...args: unknown[]) => unknown;
  "onPageChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTransferPanelSlots {
  "item"?: (scope: Record<string, unknown>) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTransferPanel: {
  new (): {
    $props: WorkbenchTransferPanelProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTransferPanelSlots;
    $emit: {
      (event: "check", ...args: unknown[]): void;
      (event: "move", ...args: unknown[]): void;
      (event: "search", ...args: unknown[]): void;
      (event: "page-change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchCascaderProps {
  "options": unknown[];
  "modelValue"?: string | number | unknown[];
  "defaultValue"?: string | number | unknown[] | null;
  "mode"?: "single" | "leaf" | "all";
  "size"?: string;
  "disabled"?: boolean;
  "label"?: string;
  "placeholder"?: string;
  "open"?: boolean;
  "defaultOpen"?: boolean;
  "defaultExpandedKeys"?: unknown[];
  "inlinePanel"?: boolean;
  "clearable"?: boolean;
  "tagRemovable"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onUpdate:open"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onExpand"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onClear"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCascaderSlots {
}
export declare const WorkbenchCascader: {
  new (): {
    $props: WorkbenchCascaderProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCascaderSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "update:open", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "expand", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
      (event: "clear", ...args: unknown[]): void;
    };
    focus(): void;
    close(): void;
  };
};
export interface WorkbenchCascaderOverflowProps {
  "id": string;
  "anchor": Record<string, unknown>;
  "items": unknown[];
  "removable"?: boolean;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onDismiss"?: (...args: unknown[]) => unknown;
  "onFocusout"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCascaderOverflowSlots {
}
export declare const WorkbenchCascaderOverflow: {
  new (): {
    $props: WorkbenchCascaderOverflowProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCascaderOverflowSlots;
    $emit: {
      (event: "remove", ...args: unknown[]): void;
      (event: "dismiss", ...args: unknown[]): void;
      (event: "focusout", ...args: unknown[]): void;
    };
    contains(target: Node | null): boolean | undefined;
  };
};
export interface WorkbenchCascaderPanelProps {
  "constrained"?: boolean;
  "options": unknown[];
  "index": unknown;
  "path": unknown[];
  "selected": unknown[];
  "mode"?: string;
  "columnSelection"?: "single" | "multiple" | "none";
  "label"?: string;
  "onExpand"?: (...args: unknown[]) => unknown;
  "onChoose"?: (...args: unknown[]) => unknown;
  "onToggle"?: (...args: unknown[]) => unknown;
  "onClose"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchCascaderPanelSlots {
}
export declare const WorkbenchCascaderPanel: {
  new (): {
    $props: WorkbenchCascaderPanelProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCascaderPanelSlots;
    $emit: {
      (event: "expand", ...args: unknown[]): void;
      (event: "choose", ...args: unknown[]): void;
      (event: "toggle", ...args: unknown[]): void;
      (event: "close", ...args: unknown[]): void;
    };
    focusFirst(): void;
  };
};
export interface WorkbenchChartProps {
  "type"?: "bar" | "line" | "area" | "bar-horizontal" | "donut" | "pie" | "gauge" | "radar";
  "appearance"?: "default" | "analysis";
  "categories"?: unknown[];
  "series"?: unknown[];
  "height"?: number;
  "unit"?: string;
  "unitRight"?: string;
  "max"?: number;
  "maxRight"?: number;
  "ticks"?: number;
  "barWidth"?: number;
  "showValues"?: boolean;
  "legend"?: boolean;
  "tooltip"?: boolean;
  "formatter"?: ((...args: never[]) => unknown) | null;
  "labelRotate"?: boolean;
  "centerValue"?: string | number;
  "centerUnit"?: string;
  "centerLabel"?: string;
  "showPercent"?: boolean;
  "thickness"?: number;
  "value"?: number;
  "min"?: number;
  "color"?: string;
  "segments"?: unknown[];
  "scaleLabels"?: unknown[];
  "gaugeMarker"?: boolean;
  "status"?: string;
  "indicators"?: unknown[];
  "ariaLabel"?: string;
}
export interface WorkbenchChartSlots {
  "gauge-center"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchChart: {
  new (): {
    $props: WorkbenchChartProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchChartSlots;
    $emit: {};
  };
};
export interface WorkbenchDatePanelProps {
  "visibleDate": unknown;
  "view"?: string;
  "yearStart"?: number;
  "selected"?: unknown[];
  "range"?: boolean;
  "hoverValue"?: string;
  "today": unknown;
  "isDisabled"?: ((...args: never[]) => unknown);
  "showPrev"?: boolean;
  "showNext"?: boolean;
  "dateMarkers"?: Record<string, unknown> | null;
  "showEmptyMarkers"?: boolean;
  "fluid"?: boolean;
  "onChoose"?: (...args: unknown[]) => unknown;
  "onNavigate"?: (...args: unknown[]) => unknown;
  "onChangeView"?: (...args: unknown[]) => unknown;
  "onHover"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDatePanelSlots {
}
export declare const WorkbenchDatePanel: {
  new (): {
    $props: WorkbenchDatePanelProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDatePanelSlots;
    $emit: {
      (event: "choose", ...args: unknown[]): void;
      (event: "navigate", ...args: unknown[]): void;
      (event: "changeView", ...args: unknown[]): void;
      (event: "hover", ...args: unknown[]): void;
    };
    focusInitial(): void;
  };
};
export interface WorkbenchDatePickerProps {
  "modelValue"?: string | unknown[];
  "type"?: "date" | "month" | "year" | "datetime";
  "range"?: boolean;
  "showTime"?: boolean;
  "disabled"?: boolean;
  "size"?: string;
  "name"?: string;
  "ariaLabel"?: string;
  "ariaDescribedby"?: string;
  "invalid"?: boolean;
  "placeholder"?: string;
  "min"?: string;
  "max"?: string;
  "disabledDate"?: ((...args: never[]) => unknown);
  "shortcuts"?: boolean | unknown[];
  "inline"?: boolean;
  "defaultOpen"?: boolean;
  "dateMarkers"?: Record<string, unknown> | null;
  "showEmptyMarkers"?: boolean;
  "fluid"?: boolean;
  "flatInline"?: boolean;
  "showInput"?: boolean;
  "previewState"?: string;
  "today"?: unknown;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onClear"?: (...args: unknown[]) => unknown;
  "onOpenChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchDatePickerSlots {
}
export declare const WorkbenchDatePicker: {
  new (): {
    $props: WorkbenchDatePickerProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchDatePickerSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "clear", ...args: unknown[]): void;
      (event: "openChange", ...args: unknown[]): void;
    };
    focus(): void;
    open(): Promise<void>;
    close(restoreFocus?: boolean): void;
  };
};
export interface WorkbenchTimePickerProps {
  "modelValue"?: string | unknown[];
  "range"?: boolean;
  "use12Hours"?: boolean;
  "showSeconds"?: boolean;
  "showNow"?: boolean;
  "disabled"?: boolean;
  "name"?: string;
  "ariaLabel"?: string;
  "ariaDescribedby"?: string;
  "invalid"?: boolean;
  "placeholder"?: string;
  "previewState"?: string;
  "defaultOpen"?: boolean;
  "teleportPanel"?: boolean;
  "inline"?: boolean;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onCancel"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTimePickerSlots {
}
export declare const WorkbenchTimePicker: {
  new (): {
    $props: WorkbenchTimePickerProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTimePickerSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "cancel", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchImageUploadProps {
  "modelValue"?: unknown[];
  "defaultValue"?: unknown[];
  "multiple"?: boolean;
  "maxCount"?: number;
  "maxSize"?: number;
  "accept"?: string;
  "disabled"?: boolean;
  "showNames"?: boolean;
  "downloadable"?: boolean;
  "batchDownload"?: boolean;
  "hint"?: string;
  "label"?: string;
  "uploadRequest"?: ((...args: never[]) => unknown);
  "previewState"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onReject"?: (...args: unknown[]) => unknown;
  "onProgress"?: (...args: unknown[]) => unknown;
  "onSuccess"?: (...args: unknown[]) => unknown;
  "onError"?: (...args: unknown[]) => unknown;
  "onCancel"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onRetry"?: (...args: unknown[]) => unknown;
  "onPreview"?: (...args: unknown[]) => unknown;
  "onDownload"?: (...args: unknown[]) => unknown;
  "onBatchDownload"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchImageUploadSlots {
}
export declare const WorkbenchImageUpload: {
  new (): {
    $props: WorkbenchImageUploadProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchImageUploadSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "reject", ...args: unknown[]): void;
      (event: "progress", ...args: unknown[]): void;
      (event: "success", ...args: unknown[]): void;
      (event: "error", ...args: unknown[]): void;
      (event: "cancel", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
      (event: "retry", ...args: unknown[]): void;
      (event: "preview", ...args: unknown[]): void;
      (event: "download", ...args: unknown[]): void;
      (event: "batch-download", ...args: unknown[]): void;
    };
    selectFiles(): void;
    retry(item: {id: string | number}): void;
    cancel(item: {id: string | number}): void;
  };
};
export interface WorkbenchImageUploadTileProps {
  "item": Record<string, unknown>;
  "disabled"?: boolean;
  "showName"?: boolean;
  "downloadable"?: boolean;
  "previewState"?: string;
  "onPreview"?: (...args: unknown[]) => unknown;
  "onDownload"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onRetry"?: (...args: unknown[]) => unknown;
  "onCancel"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchImageUploadTileSlots {
}
export declare const WorkbenchImageUploadTile: {
  new (): {
    $props: WorkbenchImageUploadTileProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchImageUploadTileSlots;
    $emit: {
      (event: "preview", ...args: unknown[]): void;
      (event: "download", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
      (event: "retry", ...args: unknown[]): void;
      (event: "cancel", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchUploadProps {
  "modelValue"?: unknown[];
  "mode"?: "click" | "drag";
  "listType"?: "text" | "compact" | "card";
  "accept"?: string;
  "maxSize"?: number;
  "limit"?: number;
  "multiple"?: boolean;
  "disabled"?: boolean;
  "background"?: boolean;
  "showTrigger"?: boolean;
  "autoUpload"?: boolean;
  "customRequest"?: ((...args: never[]) => unknown);
  "beforeUpload"?: ((...args: never[]) => unknown);
  "hint"?: string;
  "label"?: string;
  "previewState"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
  "onSelect"?: (...args: unknown[]) => unknown;
  "onProgress"?: (...args: unknown[]) => unknown;
  "onSuccess"?: (...args: unknown[]) => unknown;
  "onError"?: (...args: unknown[]) => unknown;
  "onReject"?: (...args: unknown[]) => unknown;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onPause"?: (...args: unknown[]) => unknown;
  "onResume"?: (...args: unknown[]) => unknown;
  "onPreview"?: (...args: unknown[]) => unknown;
  "onDownload"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchUploadSlots {
}
export declare const WorkbenchUpload: {
  new (): {
    $props: WorkbenchUploadProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchUploadSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
      (event: "select", ...args: unknown[]): void;
      (event: "progress", ...args: unknown[]): void;
      (event: "success", ...args: unknown[]): void;
      (event: "error", ...args: unknown[]): void;
      (event: "reject", ...args: unknown[]): void;
      (event: "remove", ...args: unknown[]): void;
      (event: "pause", ...args: unknown[]): void;
      (event: "resume", ...args: unknown[]): void;
      (event: "preview", ...args: unknown[]): void;
      (event: "download", ...args: unknown[]): void;
    };
    selectFiles(source?: Iterable<File> | ArrayLike<File> | null): Promise<void>;
    submit(): Promise<void[]> | undefined;
    pause(file: {id: string | number; status?: string}): void;
    resume(file: {id: string | number}): void;
    retry(file: {id: string | number}): void;
    remove(file: {id: string | number}): void;
  };
};
export interface WorkbenchUploadFileItemProps {
  "file": Record<string, unknown>;
  "listType"?: string;
  "background"?: boolean;
  "disabled"?: boolean;
  "previewState"?: string;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onRetry"?: (...args: unknown[]) => unknown;
  "onPause"?: (...args: unknown[]) => unknown;
  "onResume"?: (...args: unknown[]) => unknown;
  "onPreview"?: (...args: unknown[]) => unknown;
  "onDownload"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchUploadFileItemSlots {
}
export declare const WorkbenchUploadFileItem: {
  new (): {
    $props: WorkbenchUploadFileItemProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchUploadFileItemSlots;
    $emit: {
      (event: "remove", ...args: unknown[]): void;
      (event: "retry", ...args: unknown[]): void;
      (event: "pause", ...args: unknown[]): void;
      (event: "resume", ...args: unknown[]): void;
      (event: "preview", ...args: unknown[]): void;
      (event: "download", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchUploadFileListProps {
  "files"?: unknown[];
  "listType"?: string;
  "background"?: boolean;
  "disabled"?: boolean;
  "previewState"?: string;
  "label"?: string;
  "onRemove"?: (...args: unknown[]) => unknown;
  "onRetry"?: (...args: unknown[]) => unknown;
  "onPause"?: (...args: unknown[]) => unknown;
  "onResume"?: (...args: unknown[]) => unknown;
  "onPreview"?: (...args: unknown[]) => unknown;
  "onDownload"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchUploadFileListSlots {
}
export declare const WorkbenchUploadFileList: {
  new (): {
    $props: WorkbenchUploadFileListProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchUploadFileListSlots;
    $emit: {
      (event: "remove", ...args: unknown[]): void;
      (event: "retry", ...args: unknown[]): void;
      (event: "pause", ...args: unknown[]): void;
      (event: "resume", ...args: unknown[]): void;
      (event: "preview", ...args: unknown[]): void;
      (event: "download", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchAvatarProps {
  "size"?: AvatarSize | `${AvatarSize}`;
  "color"?: AvatarColor;
  "text"?: string;
  "src"?: string;
  "icon"?: boolean;
  "label"?: string;
  "onError"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchAvatarSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchAvatar: {
  new (): {
    $props: WorkbenchAvatarProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchAvatarSlots;
    $emit: {
      (event: "error", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchAvatarGroupProps {
  "items"?: AvatarGroupItem[];
  "layout"?: AvatarGroupLayout;
  "label"?: string;
}
export interface WorkbenchAvatarGroupSlots {
}
export declare const WorkbenchAvatarGroup: {
  new (): {
    $props: WorkbenchAvatarGroupProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchAvatarGroupSlots;
    $emit: {};
  };
};
export interface WorkbenchMetricCardProps {
  "title"?: string;
  "variant"?: "display-white";
  "size"?: "s" | "m" | "l" | "xl" | "xxl" | "xxxl";
  "href"?: string;
  "target"?: string;
  "rel"?: string;
  "headerActions"?: CardAction[];
  "footer"?: CardFooter | null;
  "actions"?: CardAction[];
  "layout"?: "row" | "multi" | "column";
  "labelPosition"?: "above" | "below";
  "items"?: MetricItem[];
  "onAction"?: (...args: [payload: CardActionEvent]) => unknown;
}
export interface WorkbenchMetricCardSlots {
  "header"?: (scope: Record<string, unknown>) => VNode[];
  "header-actions"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "item"?: (scope: {item:MetricItem;index:number}) => VNode[];
  "icon"?: (scope: {item:MetricItem;index:number}) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchMetricCard: {
  new (): {
    $props: WorkbenchMetricCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchMetricCardSlots;
    $emit: {
      (event: "action", ...args: [payload: CardActionEvent]): void;
    };
  };
};
export interface WorkbenchInformationCardProps {
  "title"?: string;
  "variant"?: "display-white" | "display-tinted" | "operation" | "navigation";
  "size"?: "s" | "m" | "l" | "xl" | "xxl" | "xxxl";
  "href"?: string;
  "target"?: string;
  "rel"?: string;
  "headerActions"?: CardAction[];
  "footer"?: CardFooter | null;
  "actions"?: CardAction[];
  "bodySize"?: 14;
  "description"?: string;
  "tags"?: string[];
  "structure"?: "icon" | "text-action";
  "onAction"?: (...args: [payload: CardActionEvent]) => unknown;
}
export interface WorkbenchInformationCardSlots {
  "header"?: (scope: Record<string, unknown>) => VNode[];
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "header-actions"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "content"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchInformationCard: {
  new (): {
    $props: WorkbenchInformationCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchInformationCardSlots;
    $emit: {
      (event: "action", ...args: [payload: CardActionEvent]): void;
    };
  };
};
export interface WorkbenchMediaCardProps {
  "title"?: string;
  "variant"?: "display-white" | "display-tinted" | "operation" | "navigation";
  "size"?: "s" | "m" | "l" | "xl" | "xxl" | "xxxl";
  "href"?: string;
  "target"?: string;
  "rel"?: string;
  "headerActions"?: CardAction[];
  "footer"?: CardFooter | null;
  "actions"?: CardAction[];
  "bodySize"?: 14;
  "description"?: string;
  "tags"?: string[];
  "mediaKind"?: "image" | "video";
  "mediaLabel"?: string;
  "badge"?: string;
  "onAction"?: (...args: [payload: CardActionEvent]) => unknown;
}
export interface WorkbenchMediaCardSlots {
  "header"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "media"?: (scope: Record<string, unknown>) => VNode[];
  "content"?: (scope: Record<string, unknown>) => VNode[];
  "header-actions"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchMediaCard: {
  new (): {
    $props: WorkbenchMediaCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchMediaCardSlots;
    $emit: {
      (event: "action", ...args: [payload: CardActionEvent]): void;
    };
  };
};
export interface WorkbenchQuickAppCardProps {
  "title"?: string;
  "variant"?: "display-white";
  "size"?: "s" | "m" | "l" | "xl" | "xxl" | "xxxl";
  "href"?: string;
  "target"?: string;
  "rel"?: string;
  "headerActions"?: CardAction[];
  "footer"?: CardFooter | null;
  "actions"?: CardAction[];
  "layout"?: "row" | "multi" | "column";
  "items"?: QuickAppItem[];
  "onAction"?: (...args: [payload: CardActionEvent]) => unknown;
  "onActivate"?: (...args: [payload: QuickAppActivateEvent]) => unknown;
}
export interface WorkbenchQuickAppCardSlots {
  "header"?: (scope: Record<string, unknown>) => VNode[];
  "header-actions"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "item"?: (scope: {item:QuickAppItem;index:number}) => VNode[];
  "empty"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchQuickAppCard: {
  new (): {
    $props: WorkbenchQuickAppCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchQuickAppCardSlots;
    $emit: {
      (event: "action", ...args: [payload: CardActionEvent]): void;
      (event: "activate", ...args: [payload: QuickAppActivateEvent]): void;
    };
  };
};
export interface WorkbenchEventCalendarProps {
  "events": EventCalendarEvent[];
  "initialDate": string;
  "today"?: Date;
  "ariaLabel"?: string;
  "agendaLabel"?: string;
  "emptyText"?: string;
  "onOpen"?: (...args: [event: EventCalendarEvent]) => unknown;
  "onSelect"?: (...args: [date: string]) => unknown;
}
export interface WorkbenchEventCalendarSlots {
}
export declare const WorkbenchEventCalendar: {
  new (): {
    $props: WorkbenchEventCalendarProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchEventCalendarSlots;
    $emit: {
      (event: "open", ...args: [event: EventCalendarEvent]): void;
      (event: "select", ...args: [date: string]): void;
    };
  };
};
export interface WorkbenchTabsHeaderProps {
  "modelValue": string | number;
  "items": TabsHeaderItem[];
  "size"?: 'small' | 'large';
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: [value: string | number]) => unknown;
}
export interface WorkbenchTabsHeaderSlots {
  "extra"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchTabsHeader: {
  new (): {
    $props: WorkbenchTabsHeaderProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTabsHeaderSlots;
    $emit: {
      (event: "update:modelValue", ...args: [value: string | number]): void;
    };
  };
};
export interface WorkbenchFilterChipsProps {
  "modelValue": string;
  "items": FilterChipItem[];
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: [value: string]) => unknown;
}
export interface WorkbenchFilterChipsSlots {
}
export declare const WorkbenchFilterChips: {
  new (): {
    $props: WorkbenchFilterChipsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFilterChipsSlots;
    $emit: {
      (event: "update:modelValue", ...args: [value: string]): void;
    };
  };
};
export interface WorkbenchExpandCardProps {
  "expanded"?: boolean;
  "title": string;
  "onUpdate:expanded"?: (...args: [value: boolean]) => unknown;
}
export interface WorkbenchExpandCardSlots {
  "icon"?: (scope: Record<string, unknown>) => VNode[];
  "title"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchExpandCard: {
  new (): {
    $props: WorkbenchExpandCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchExpandCardSlots;
    $emit: {
      (event: "update:expanded", ...args: [value: boolean]): void;
    };
  };
};
export interface WorkbenchPolicyLinksProps {
  "items": Array<string | PolicyLinkItem>;
  "href"?: string;
  "ariaLabel"?: string;
}
export interface WorkbenchPolicyLinksSlots {
}
export declare const WorkbenchPolicyLinks: {
  new (): {
    $props: WorkbenchPolicyLinksProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchPolicyLinksSlots;
    $emit: {};
  };
};
export interface WorkbenchInfoListProps {
  "items": InfoListItem[];
  "href"?: string;
}
export interface WorkbenchInfoListSlots {
}
export declare const WorkbenchInfoList: {
  new (): {
    $props: WorkbenchInfoListProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchInfoListSlots;
    $emit: {};
  };
};
export interface WorkbenchMoreActionProps {
  "label"?: string;
  "disabled"?: boolean;
  "onClick"?: (...args: [event: MouseEvent]) => unknown;
}
export interface WorkbenchMoreActionSlots {
}
export declare const WorkbenchMoreAction: {
  new (): {
    $props: WorkbenchMoreActionProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchMoreActionSlots;
    $emit: {
      (event: "click", ...args: [event: MouseEvent]): void;
    };
  };
};
export interface WorkbenchCertificationDetailsProps {
  "details": CertificationDetailsData;
  "ariaLabel"?: string;
}
export interface WorkbenchCertificationDetailsSlots {
}
export declare const WorkbenchCertificationDetails: {
  new (): {
    $props: WorkbenchCertificationDetailsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchCertificationDetailsSlots;
    $emit: {};
  };
};
export interface WorkbenchFollowupRowsProps {
  "rows": FollowupRow[];
  "members"?: FollowupMember[];
  "onAdd"?: (...args: unknown[]) => unknown;
  "onDelete"?: (...args: unknown[]) => unknown;
  "onUpdateField"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchFollowupRowsSlots {
}
export declare const WorkbenchFollowupRows: {
  new (): {
    $props: WorkbenchFollowupRowsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchFollowupRowsSlots;
    $emit: {
      (event: "add", ...args: unknown[]): void;
      (event: "delete", ...args: unknown[]): void;
      (event: "update-field", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchTransactionStageProgressProps {
  "items": TransactionStageItem[];
  "modelValue"?: number;
  "current"?: number;
  "readonly"?: boolean;
  "ariaLabel"?: string;
  "onUpdate:modelValue"?: (...args: unknown[]) => unknown;
  "onChange"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchTransactionStageProgressSlots {
}
export declare const WorkbenchTransactionStageProgress: {
  new (): {
    $props: WorkbenchTransactionStageProgressProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchTransactionStageProgressSlots;
    $emit: {
      (event: "update:modelValue", ...args: unknown[]): void;
      (event: "change", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchContentSectionProps {
  "title"?: string;
  "headingLevel"?: 1 | 2 | 3 | 4 | 5 | 6;
}
export interface WorkbenchContentSectionSlots {
  "heading"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "meta"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchContentSection: {
  new (): {
    $props: WorkbenchContentSectionProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchContentSectionSlots;
    $emit: {};
  };
};
export interface WorkbenchSectionedEditorProps {
  "sections": ReadonlyArray<{ id: string; title: string }>;
}
export interface WorkbenchSectionedEditorSlots {
  [name: string]: ((scope: { section: WorkbenchSectionedEditorProps["sections"][number] }) => VNode[]) | undefined;
}
export declare const WorkbenchSectionedEditor: {
  new (): {
    $props: WorkbenchSectionedEditorProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchSectionedEditorSlots;
    $emit: {};
  };
};
export interface WorkbenchReadonlyFieldsProps {
  "title": string;
  "titleVisible"?: boolean;
  "model": Record<string, unknown>;
  "fields": ReadonlyField[];
  "columns"?: 1 | 2 | 3 | 4;
  "labelPosition"?: string;
  "labelWidth"?: string;
  "density"?: string;
  "onCopy"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchReadonlyFieldsSlots {
  [name: `value-${string}`]: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchReadonlyFields: {
  new (): {
    $props: WorkbenchReadonlyFieldsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchReadonlyFieldsSlots;
    $emit: {
      (event: "copy", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchStaticFieldsProps {
  "label": string;
  "model": Record<string, unknown>;
  "fields": StaticField[];
  "onCopy"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchStaticFieldsSlots {
  [name: `value-${string}`]: (scope: Record<string, unknown>) => VNode[];
  [name: `action-${string}`]: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchStaticFields: {
  new (): {
    $props: WorkbenchStaticFieldsProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchStaticFieldsSlots;
    $emit: {
      (event: "copy", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchRecordCardProps {
  "title": string;
  "href"?: string;
  "status"?: string;
  "tone"?: string;
  "tags"?: unknown[];
  "selectable"?: boolean;
  "selectDisabled"?: boolean;
  "selected"?: boolean;
  "selectLabel"?: string;
  "favorite"?: boolean;
  "starred"?: boolean;
  "openOnTitle"?: boolean;
  "deletable"?: boolean;
  "actions"?: unknown[];
  "onSelect"?: (...args: unknown[]) => unknown;
  "onFavorite"?: (...args: unknown[]) => unknown;
  "onOpen"?: (...args: unknown[]) => unknown;
  "onDelete"?: (...args: unknown[]) => unknown;
  "onAction"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchRecordCardSlots {
  "header-actions"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
  "progress"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchRecordCard: {
  new (): {
    $props: WorkbenchRecordCardProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchRecordCardSlots;
    $emit: {
      (event: "select", ...args: unknown[]): void;
      (event: "favorite", ...args: unknown[]): void;
      (event: "open", ...args: unknown[]): void;
      (event: "delete", ...args: unknown[]): void;
      (event: "action", ...args: unknown[]): void;
    };
  };
};
export interface WorkbenchRecordWorkspaceProps {
  "toolbarClass"?: string;
  "selectedCount"?: number;
  "selectableCount"?: number;
  "checked"?: boolean;
  "indeterminate"?: boolean;
  "onToggleAll"?: (...args: unknown[]) => unknown;
}
export interface WorkbenchRecordWorkspaceSlots {
  "filters"?: (scope: Record<string, unknown>) => VNode[];
  "actions"?: (scope: Record<string, unknown>) => VNode[];
  "default"?: (scope: Record<string, unknown>) => VNode[];
  "footer"?: (scope: Record<string, unknown>) => VNode[];
}
export declare const WorkbenchRecordWorkspace: {
  new (): {
    $props: WorkbenchRecordWorkspaceProps & VNodeProps & AllowedComponentProps & ComponentCustomProps;
    $slots: WorkbenchRecordWorkspaceSlots;
    $emit: {
      (event: "toggle-all", ...args: unknown[]): void;
    };
  };
};
import type { Ref, ComputedRef, MaybeRefOrGetter } from 'vue';
export type WorkbenchJsonValue =
  string | number | boolean | null | WorkbenchJsonValue[] | { [key: string]: WorkbenchJsonValue };
export type WorkbenchQueryModel = Record<string, WorkbenchJsonValue>;
export declare const useQueryTransaction: (options: {
  fields: Array<string | { key: string; default?: WorkbenchJsonValue }>;
  scope?: MaybeRefOrGetter<unknown>;
  page?: Ref<number>;
  pageSize?: Ref<number>;
  total?: MaybeRefOrGetter<number>;
}) => {
  draft: WorkbenchQueryModel;
  applied: WorkbenchQueryModel;
  expanded: Ref<boolean>;
  confirm(): void;
  cancel(): void;
  reset(): void;
  remove(key: string): void;
};
export declare const useScopedSelection: <Id extends string | number>(options: {
  scope: MaybeRefOrGetter<unknown>;
  visibleIds: MaybeRefOrGetter<Id[]>;
  disabledIds?: MaybeRefOrGetter<Id[]>;
}) => {
  selectedIds: Ref<Id[]>;
  selectedCount: ComputedRef<number>;
  checked: ComputedRef<boolean>;
  indeterminate: ComputedRef<boolean>;
  toggle(id: Id, checked: boolean): void;
  toggleAll(checked: boolean): void;
  clear(): void;
};
export declare const useStageBrowsing: (options: {
  current: MaybeRefOrGetter<number>;
  count: MaybeRefOrGetter<number>;
  viewed?: MaybeRefOrGetter<number>;
}) => { viewedStage: Ref<number>; browse(index: number): void; goCurrent(): void };
export type WorkbenchSaveResult<T> = { ok: true; value: T } | { ok: false; error: unknown };
export declare const useEditTransaction: <T extends WorkbenchQueryModel>(options: {
  model: T;
  active: MaybeRefOrGetter<boolean>;
}) => {
  baseline: Ref<T>;
  dirty: ComputedRef<boolean>;
  leaveOpen: Ref<boolean>;
  pendingNavigation: Ref<(() => void) | null>;
  saving: Ref<boolean>;
  error: Ref<unknown>;
  reset(value: T): void;
  markSaved(): void;
  navigate(action: () => void): boolean;
  confirmLeave(): void;
  cancelLeave(): void;
  runSave<R>(action: () => R | Promise<R>): Promise<WorkbenchSaveResult<R>>;
};
export type WorkbenchContentState =
  | { kind: 'loading'; type: 'loading'; recovery: null }
  | { kind: 'error'; type: 'load-failed'; recovery: 'retry' }
  | { kind: 'content'; type: 'content'; recovery: null }
  | { kind: 'filtered'; type: 'no-results'; recovery: 'reset' }
  | { kind: 'future'; type: 'no-data'; recovery: 'go-current' }
  | { kind: 'empty'; type: 'no-data'; recovery: 'create' };
export declare const resolveContentState: (options?: {
  loading?: boolean;
  error?: unknown;
  count?: number;
  filtered?: boolean;
  future?: boolean;
}) => WorkbenchContentState;

export interface DraftCommitRecord {
  defaults?: Record<string, WorkbenchJsonValue>;
  draft?: Record<string, WorkbenchJsonValue> | null;
  arranged?: Record<string, WorkbenchJsonValue> | null;
  result?: string;
}
export type DraftCommitOutcome =
  | { ok: true }
  | { ok: false; reason: 'unavailable' | 'cancelled' | 'stale' | 'failed'; error?: unknown };
export declare const useDraftThenCommit: (initial?: DraftCommitRecord) => {
  record: Readonly<Ref<Readonly<DraftCommitRecord>>>;
  stage: ComputedRef<'pending' | 'draft' | 'arranged' | 'resulted'>;
  pending: Readonly<Ref<boolean>>;
  error: Readonly<Ref<unknown>>;
  saveDraft(value: Record<string, WorkbenchJsonValue>): boolean;
  commit(
    action: (
      draft: Record<string, WorkbenchJsonValue>,
    ) => Record<string, WorkbenchJsonValue> | Promise<Record<string, WorkbenchJsonValue>>,
    confirm?: (draft: Record<string, WorkbenchJsonValue>) => boolean | Promise<boolean>,
  ): Promise<DraftCommitOutcome>;
  updateResult(value: { status: string; result: string }): boolean;
  reset(value?: DraftCommitRecord): void;
};

