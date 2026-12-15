import i18n from "src/i18n";
import { create } from "zustand";
import { forgotPasswordAPI } from "src/services/api.services";
import { ForgotPasswordRequest } from "src/types/auth/ForgotPassword";

interface ForgotPasswordStore {
    loading: boolean;
    successMessage?: string | null;
    errorMessage?: string | null;

    forgotPassword: (payload: ForgotPasswordRequest) => Promise<void>;
    resetState: () => void;
}

export const useForgotPasswordStore = create<ForgotPasswordStore>((set) => ({
    loading: false,
    successMessage: null,
    errorMessage: null,

    forgotPassword: async (payload) => {
        set({ loading: true, successMessage: null, errorMessage: null });

        try {
            const res = await forgotPasswordAPI(payload);

            const msg =
                (res.data && (res.data.message as string)) ||
                i18n.t("resetPassword.successDesc");

            set({ successMessage: msg });
        } catch (error: any) {
            const msg =
                error?.response?.data?.message ||
                i18n.t("resetPassword.failedDesc");

            set({ errorMessage: msg });
            throw error;
        } finally {
            set({ loading: false });
        }
    },

    resetState: () => set({ successMessage: null, errorMessage: null }),
}));
