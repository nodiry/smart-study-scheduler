import { t } from "../../lib/i18n";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Mail, Lock, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api } from "../../api";
import type { User } from "../../types";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Minimum 6 characters"),
});
type Form = z.infer<typeof schema>;

interface Props {
  mode: "signin" | "signup";
  onClose: () => void;
  onLogin: (user: User) => void;
  onModeChange: (m: "signin" | "signup") => void;
}

export default function AuthPanel({
  mode,
  onClose,
  onLogin,
  onModeChange,
}: Props) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    setLoading(true);
    try {
      if (mode === "signup") {
        await api.auth.signup(data.email, data.password);
        toast.success(t("Account created, sign in to continue"));
        onModeChange("signin");
      } else {
        const { user } = await api.auth.signin(data.email, data.password);
        onLogin(user);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        className="relative z-10 w-full max-w-sm rounded-2xl border p-8 shadow-2xl shadow-black/60"
        style={{ background: "var(--card)", borderColor: "rgb(var(--ink) / 0.08)" }}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>

        <h2 className="mb-1 text-2xl font-bold text-white">
          {mode === "signin" ? t("Welcome back") : t("Create account")}
        </h2>
        <p className="mb-7 text-sm" style={{ color: "var(--text-secondary)" }}>
          {mode === "signin"
            ? t("Sign in to your study space")
            : t("Start your smarter study journey")}
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 size-4"
                style={{ color: "var(--text-secondary)" }}
              />
              <input
                {...register("email")}
                type="email"
                placeholder={t("Email")}
                className="w-full rounded-xl py-3 pl-10 pr-4 text-white placeholder-(--text-secondary) transition-colors focus:outline-none"
                style={{
                  background: "rgb(var(--ink) / 0.04)",
                  border: "1px solid rgb(var(--ink) / 0.08)",
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(79,142,247,0.5)")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "rgb(var(--ink) / 0.08)")
                }
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">
                {t(errors.email.message ?? "")}
              </p>
            )}
          </div>

          <div>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 size-4"
                style={{ color: "var(--text-secondary)" }}
              />
              <input
                {...register("password")}
                type="password"
                placeholder={t("Password")}
                className="w-full rounded-xl py-3 pl-10 pr-4 text-white placeholder-(--text-secondary) transition-colors focus:outline-none"
                style={{
                  background: "rgb(var(--ink) / 0.04)",
                  border: "1px solid rgb(var(--ink) / 0.08)",
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(79,142,247,0.5)")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "rgb(var(--ink) / 0.08)")
                }
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">
                {t(errors.password.message ?? "")}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-[#fff] transition-all disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #4f8ef7, #7c6af5)",
            }}
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {mode === "signin" ? t("Sign In") : t("Create Account")}
          </button>
        </form>

        <p className="mt-5 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
          {mode === "signin" ? t("No account?") : t("Have an account?")}{" "}
          <button
            onClick={() =>
              onModeChange(mode === "signin" ? "signup" : "signin")
            }
            className="font-medium transition-colors hover:opacity-80"
            style={{ color: "#4f8ef7" }}
          >
            {mode === "signin" ? t("Sign up") : t("Sign in")}
          </button>
        </p>
      </motion.div>
    </motion.div>
  );
}
