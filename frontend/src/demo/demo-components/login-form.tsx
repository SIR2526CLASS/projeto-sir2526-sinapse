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
              <h1 className="text-2xl font-bold">Inicia sessão na tua conta</h1>
              <p className="text-muted-foreground text-sm text-balance">
                Introduz o teu email para iniciares sessão
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                ref={emailRef}
                id="email"
                type="email"
                placeholder="m@exemplo.pt"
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
              <Button type="submit">Iniciar sessão</Button>
            </Field>
            {success && (
              <div className="text-sm text-green-600 text-center">
                Sessão iniciada com sucesso
              </div>
            )}
            <Field>
              <FieldDescription className="text-center">
                Não tens conta?{" "}
                <button
                  type="button"
                  onClick={onSignUpClick}
                  className="underline underline-offset-4"
                >
                  Criar conta
                </button>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
