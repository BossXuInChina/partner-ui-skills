export declare const bannerProps: {
    title: {
        type: StringConstructor;
        required: true;
    };
    subtitle: {
        type: StringConstructor;
        default: string;
    };
    image: {
        type: StringConstructor;
        default: string;
    };
    breadcrumb: {
        type: () => {
            id: string;
            label: string;
            href?: string;
        }[];
        default: () => never[];
    };
};
