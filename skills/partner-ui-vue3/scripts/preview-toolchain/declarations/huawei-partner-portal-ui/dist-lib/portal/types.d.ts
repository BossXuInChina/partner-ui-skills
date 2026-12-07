export interface PortalMetaItem {
    /** PortalIcon name, e.g. '时间_14px'. */
    icon?: string;
    text: string;
}
export interface PortalStatus {
    label: string;
    /** PortalTag status. */
    status?: 'waiting' | 'info' | 'success' | 'warning' | 'alert' | 'error' | 'none';
}
