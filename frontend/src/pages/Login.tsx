import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLogin } from '@/lib/queries';
import { AuthShell } from './AuthShell';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export function Login() {
  const navigate = useNavigate();
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormData) {
    try {
      await login.mutateAsync(values);
      navigate('/dashboard');
    } catch {
      /* error rendered below */
    }
  }

  const apiError = (login.error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to keep swapping skills with the community."
      side="right"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />
        {apiError && <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{apiError}</div>}
        <Button type="submit" variant="secondary" size="lg" loading={login.isPending}>Log in</Button>
        <p className="text-center text-sm text-ink-muted">
          New here? <Link to="/register" className="font-semibold text-ink hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
