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
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { getApiError } from "../api/axios";
import { registerUser } from "../api/authApi";

const registerSchema = z.object({
  name: z.string().min(2, "Enter your name."),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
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
      toast.success("Account created. Please log in.");
      navigate("/login");
    },
    onError: (error) => toast.error(getApiError(error, "Registration failed.")),
  });

  return (
    <main className="auth-page page-shell">
      <section className="auth-panel">
        <Brand />
        <PageHeader
          eyebrow="Get started"
          title="Create your"
          accent="private"
          suffix=" space"
          description="Start uploading and sharing files securely."
        />
        <form
          className="form-stack"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <Input
            id="name"
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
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
            autoComplete="new-password"
            strength
            error={errors.password?.message}
            {...register("password")}
          />
          <Button type="submit" busy={mutation.isPending} className="w-full">
            {mutation.isPending ? "Creating account..." : "Register"}
          </Button>
        </form>
        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="text-link">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
