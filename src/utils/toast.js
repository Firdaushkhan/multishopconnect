import { toast } from "react-toastify";

// 🔁 alert() override — ZERO code change required elsewhere
window.alert = (message) => {
  toast.info(message);
};

// 🎯 Central toast helpers
export const showSuccess = (msg) => toast.success(msg);
export const showError = (msg) => toast.error(msg);
export const showWarning = (msg) => toast.warning(msg);
export const showInfo = (msg) => toast.info(msg);
