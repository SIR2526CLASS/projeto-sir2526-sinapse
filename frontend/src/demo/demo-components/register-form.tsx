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
  onRegister: (data: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  onSignInClick: () => void;
  error?: string;
  loading?: boolean;
};

export function RegisterForm({
  onRegister,
  onSignInClick,
  loading,
  error,
  ...props
}: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const name = nameRef.current?.value ?? "";
    const email = emailRef.current?.value ?? "";
    const password = passwordRef.current?.value ?? "";

    await onRegister({ name, email, password });
  };
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-xs">
        <form
          className={cn("flex flex-col gap-6" /* className */)}
          {...props}
          onSubmit={handleSubmit}
        >
          <FieldGroup>
            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-2xl font-bold">Cria a tua conta</h1>
              <p className="text-muted-foreground text-sm text-balance">
                Preenche o formulário abaixo para criares a tua conta
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="name">Nome completo</FieldLabel>
              <Input
                id="name"
                ref={nameRef}
                type="text"
                placeholder="John Doe"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                ref={emailRef}
                type="email"
                placeholder="m@example.com"
                required
              />
              <FieldDescription>
                Iremos usar este email para entrar em contacto contigo. Não
                partilhes o email com ninguém.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" ref={passwordRef} type="password" required />
              <FieldDescription>
                Tem que ter pelo menos 8 caratéres.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">
                Confirmar Password
              </FieldLabel>
              <Input id="confirm-password" type="password" required />
              <FieldDescription>
                Por favor confirma a tua password.
              </FieldDescription>
            </Field>
            <Field>
              <Button type="submit">Criar conta</Button>
            </Field>
            <Field>
              <FieldDescription className="px-6 text-center">
                Já tens conta?{" "}
                <button
                  type="button"
                  onClick={onSignInClick}
                  className="underline underline-offset-4"
                >
                  Iniciar sessão
                </button>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
