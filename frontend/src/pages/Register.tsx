import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRegister } from '@/lib/queries';
import { AuthShell } from './AuthShell';

const schema = z.object({
  name: z.string().min(2, 'Tell us your name'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export function Register() {
  const navigate = useNavigate();
  const reg = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormData) {
    try {
      await reg.mutateAsync(values);
      navigate('/onboarding');
    } catch { /* shown below */ }
  }

  const apiError = (reg.error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message;

  return (
    <AuthShell
      title="Create your free account"
      subtitle="Join thousands who learn by teaching."
      side="left"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Full name" autoComplete="name" {...register('name')} error={errors.name?.message} />
        <Input label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email?.message} />
        <Input label="Password" type="password" autoComplete="new-password" {...register('password')} error={errors.password?.message} />
        {apiError && <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{apiError}</div>}
        <Button type="submit" variant="secondary" size="lg" loading={reg.isPending}>Create account</Button>
        <p className="text-xs text-ink-muted">
          By signing up you agree to our community guidelines. No payments, ever.
        </p>
        <p className="text-center text-sm text-ink-muted">
          Already a member? <Link to="/login" className="font-semibold text-ink hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
