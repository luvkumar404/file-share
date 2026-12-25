import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderArt } from "../components/landing/LandingVisuals";
import { Button, FieldError, Input, PageHeader, PasswordInput } from "../components/common/UI";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { getApiError } from "../api/axios";
import { registerUser } from "../api/authApi";

const registerSchema = z.object({
  email: z.string().trim().email("Enter a valid email.").max(255),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      toast.success("Account created. Please log in.", { id: "registration" });
      navigate("/login");
    },
  });

  return (
    <main className="auth-page page-shell">
      <FolderArt />
      <section className="auth-panel surface">
        <PageHeader
          eyebrow="Get started"
          title="create account."
          description="Use your email to set up private file storage."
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
            autoComplete="new-password"
            strength
            error={errors.password?.message}
            {...register("password")}
          />
          {mutation.isError && (
            <FieldError>{getApiError(mutation.error, "Registration failed.")}</FieldError>
          )}
          <Button type="submit" busy={mutation.isPending} className="w-full">
            {mutation.isPending ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="text-link">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}
