import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import Brand from "../components/layout/Brand";
import {
  Button,
  Input,
  PageHeader,
  PasswordInput,
} from "../components/common/UI";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";

import { getApiError } from "../api/axios";
import { loginUser } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email."),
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
      toast.success("Logged in successfully.");
      navigate(returnTo, { replace: true });
    },
    onError: (error) => toast.error(getApiError(error, "Login failed.")),
  });

  return (
    <main className="auth-page page-shell">
      <section className="auth-panel">
        <Brand />
        <PageHeader
          eyebrow="Welcome back"
          title="Log in to"
          accent="SecureShare"
          description="Log in to manage your secure files."
        />
        <form
          className="form-stack"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <PasswordInput
            id="password"
            label="Password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Button type="submit" busy={mutation.isPending} className="w-full">
            {mutation.isPending ? "Logging in..." : "Login"}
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
