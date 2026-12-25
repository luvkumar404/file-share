import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderArt } from "../components/landing/LandingVisuals";
import { Button, FieldError, Input, PageHeader, PasswordInput } from "../components/common/UI";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";

import { getApiError } from "../api/axios";
import { loginUser } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email.").max(255),
  password: z.string().min(1, "Password is required."),
});
type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const { saveLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from?.pathname || "/dashboard";

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      saveLogin(data.access_token);
      toast.dismiss("registration");
      navigate(returnTo, { replace: true });
    },
  });

  return (
    <main className="auth-page page-shell">
      <FolderArt />
      <section className="auth-panel surface">
        <PageHeader
          eyebrow="Welcome back"
          title="log in."
          description="Access your files and create share links."
        />
        <form
          noValidate
          className="form-stack"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <Input
            id="email"
            label="Email address"
            placeholder="you@example.com"
            type="email"
            maxLength={255}
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <PasswordInput
            id="password"
            label="Password"
            maxLength={128}
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          {mutation.isError && (
            <FieldError>{getApiError(mutation.error, "Login failed.")}</FieldError>
          )}
          <Button type="submit" busy={mutation.isPending} className="w-full">
            {mutation.isPending ? "Logging in…" : "Log in"}
          </Button>
        </form>
        <p className="auth-switch">
          New here?{" "}
          <Link to="/register" className="text-link">
            Create account
          </Link>
        </p>
      </section>
    </main>
  );
}
