import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRef, type FormEvent } from "react";

type Props = {
  onLogin: (data: { email: string; password: string }) => Promise<void>;
  onSignUpClick: () => void;
  error?: string;
  loading?: boolean;
  success?: string | boolean;
};

export function LoginForm({
  onLogin,
  onSignUpClick,
  loading,
  error,
  success,
  ...props
}: Props) {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const email = emailRef.current?.value ?? "";
    const password = passwordRef.current?.value ?? "";

    await onLogin({ email, password });
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-xs">
        <form
          className={cn("flex flex-col gap-6" /*, className*/)}
          {...props}
          onSubmit={handleSubmit}
        >
          <FieldGroup>
            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-2xl font-bold">Login to your account</h1>
              <p className="text-muted-foreground text-sm text-balance">
                Enter your email below to login to your account
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                ref={emailRef}
                id="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </Field>
            <Field>
              <div className="flex items-center">
                <FieldLabel htmlFor="password">Password</FieldLabel>
              </div>
              <Input ref={passwordRef} id="password" type="password" required />
            </Field>
            <Field>
              <Button type="submit">Login</Button>
            </Field>
            {success && (
              <div className="text-sm text-green-600 text-center">
                Logged in successfully
              </div>
            )}
            <Field>
              <FieldDescription className="text-center">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={onSignUpClick}
                  className="underline underline-offset-4"
                >
                  Sign up
                </button>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
