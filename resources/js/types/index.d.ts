import { CashierShift, ShopSetting, UserRole } from './models';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    has_pin?: boolean;
    email_verified_at?: string;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    shopSetting: ShopSetting | null;
    activeShift: (CashierShift & { user?: { id: number; name: string } }) | null;
    flash: FlashMessages;
};
