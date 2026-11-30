import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/lib/auth';

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue. Veuillez réessayer.';
}

function getDestination(destination?: string | null) {
  return destination?.startsWith('/') && !destination.startsWith('//') && !destination.includes('\\')
    ? destination
    : '/client';
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signInWithGoogle, isAdmin, user, loading, configurationError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('phone');

  useEffect(() => {
    if (loading || !user) return;
    let active = true;
    const redirect = async () => {
      try {
        const admin = await isAdmin();
        if (!active) return;
        const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
        const requestedAdminPath = requestedPath?.startsWith('/admin/') ? getDestination(requestedPath) : null;
        navigate(admin ? requestedAdminPath ?? '/admin' : getDestination(requestedPath), { replace: true });
      } catch (redirectError: unknown) {
        if (active) setError(getErrorMessage(redirectError));
      }
    };
    void redirect();
    return () => {
      active = false;
    };
  }, [loading, user, location.state, isAdmin, navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      await signIn(
        String(formData.get(loginMethod === 'phone' ? 'phone' : 'email')).trim(),
        String(formData.get('password')),
        loginMethod,
      );
    } catch (submitError: unknown) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      await signInWithGoogle(getDestination(requestedPath));
    } catch (signInError: unknown) {
      setError(getErrorMessage(signInError));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-6 bg-ink-50">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex"><Logo /></Link>
          <h1 className="mt-8 font-display text-2xl font-bold text-ink-700">Connexion</h1>
          <p className="mt-1 text-sm text-ink-500">Accédez à votre espace client et prestataire.</p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink-100 p-1">
              <button type="button" onClick={() => setLoginMethod('phone')} className={`rounded-lg py-2 text-sm font-medium ${loginMethod === 'phone' ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
                Téléphone
              </button>
              <button type="button" onClick={() => setLoginMethod('email')} className={`rounded-lg py-2 text-sm font-medium ${loginMethod === 'email' ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
                Email
              </button>
            </div>
            {loginMethod === 'phone' ? (
            <div>
              <label className="label">Numéro de téléphone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type="tel" name="phone" autoComplete="tel" required className="input pl-9" placeholder="+243 890 000 000" />
              </div>
            </div>
            ) : (
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input type="email" name="email" autoComplete="email" required className="input pl-9" placeholder="vous@email.com" />
                </div>
              </div>
            )}
            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type={showPassword ? 'text' : 'password'} name="password" autoComplete="current-password" required className="input pl-9 pr-9" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="h-4 w-4 rounded text-primary-500" />
                <span className="text-sm text-ink-600">Se souvenir de moi</span>
              </label>
              <Link to="/reset-password" className="text-sm text-primary-600 hover:underline">Mot de passe oublié ?</Link>
            </div>
            {(error || configurationError) && <p className="text-sm text-error" role="alert">{error || configurationError}</p>}
            <button type="submit" disabled={submitting || !!configurationError} className="btn-primary w-full">
              {submitting ? 'Connexion…' : 'Se connecter'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-ink-400">
            <span className="h-px flex-1 bg-ink-200" />ou<span className="h-px flex-1 bg-ink-200" />
          </div>
          <button type="button" disabled={submitting || !!configurationError} onClick={() => void handleGoogleSignIn()} className="btn-outline w-full">
            <GoogleMark />Continuer avec Google
          </button>

          <p className="mt-6 text-center text-sm text-ink-500">
            Pas encore de compte ? <Link to="/register" className="font-semibold text-primary-600 hover:underline">Créer un compte</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-primary-500 text-white p-12 flex-col justify-center">
        <div className="max-w-md">
          <h2 className="font-display text-3xl font-bold text-white">Un compte. Deux espaces.</h2>
          <p className="mt-4 text-primary-100">Avec MOSALA, un seul compte vous donne accès à l'espace client et à l'espace prestataire. Basculez quand vous voulez.</p>
          <ul className="mt-8 space-y-3">
            {['Gérez vos demandes et devis', 'Recevez des opportunités de travail', 'Messagerie et notifications intégrées'].map((f) => (
              <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-accent-300" /> {f}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, signInWithGoogle, configurationError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isProvider, setIsProvider] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [registerMethod, setRegisterMethod] = useState<'email' | 'phone'>('phone');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const result = await signUp(
        String(formData.get(registerMethod === 'phone' ? 'phone' : 'email')).trim(),
        String(formData.get('password')),
        {
          first_name: String(formData.get('first_name')),
          last_name: String(formData.get('last_name')),
          phone: String(formData.get('phone')),
        },
        registerMethod,
      );
      if (result.needsEmailConfirmation) setConfirmationRequired(true);
      else navigate(isProvider ? '/provider' : '/client', { replace: true });
    } catch (submitError: unknown) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    if (!termsAccepted) {
      setError('Acceptez les conditions générales et la politique de confidentialité pour continuer.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithGoogle(isProvider ? '/provider' : '/client', true);
    } catch (signInError: unknown) {
      setError(getErrorMessage(signInError));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-6 bg-ink-50">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex"><Logo /></Link>
          <h1 className="mt-8 font-display text-2xl font-bold text-ink-700">Créer un compte</h1>
          <p className="mt-1 text-sm text-ink-500">Un seul compte pour client et prestataire.</p>

          <div className="mt-6 grid grid-cols-2 gap-2 p-1 bg-ink-100 rounded-xl">
            <button onClick={() => setIsProvider(false)} className={`rounded-lg py-2 text-sm font-medium transition-colors ${!isProvider ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
              Je suis un client
            </button>
            <button onClick={() => setIsProvider(true)} className={`rounded-lg py-2 text-sm font-medium transition-colors ${isProvider ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
              Je suis prestataire
            </button>
          </div>

          {confirmationRequired ? (
            <div className="mt-6 rounded-xl bg-accent-50 p-4 text-sm text-accent-800" role="status">
              Votre compte a été créé. Vérifiez votre email ou votre téléphone pour confirmer votre inscription avant de vous connecter.
            </div>
          ) : <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Prénom</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input name="first_name" autoComplete="given-name" required className="input pl-9" placeholder="Jean" />
                </div>
              </div>
              <div>
                <label className="label">Nom</label>
                <input name="last_name" autoComplete="family-name" required className="input" placeholder="Kabongo" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink-100 p-1">
              <button type="button" onClick={() => setRegisterMethod('phone')} className={`rounded-lg py-2 text-sm font-medium ${registerMethod === 'phone' ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
                Avec téléphone
              </button>
              <button type="button" onClick={() => setRegisterMethod('email')} className={`rounded-lg py-2 text-sm font-medium ${registerMethod === 'email' ? 'bg-white text-primary-600 shadow-soft' : 'text-ink-500'}`}>
                Avec email
              </button>
            </div>
            {registerMethod === 'phone' ? (
            <div>
              <label className="label">Téléphone (WhatsApp)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input name="phone" type="tel" autoComplete="tel" required className="input pl-9" placeholder="+243 890 000 000" />
              </div>
            </div>
            ) : (
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type="email" name="email" autoComplete="email" required className="input pl-9" placeholder="vous@email.com" />
              </div>
            </div>
            )}
            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type={showPassword ? 'text' : 'password'} name="password" autoComplete="new-password" minLength={8} required className="input pl-9 pr-9" placeholder="8 caractères minimum" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {isProvider && (
              <div className="rounded-xl bg-accent-50 p-3 flex items-start gap-2">
                <Wrench className="h-5 w-5 text-accent-600 shrink-0 mt-0.5" />
                <p className="text-xs text-accent-700">Vous pourrez compléter votre profil professionnel après l'inscription.</p>
              </div>
            )}
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} className="h-4 w-4 rounded text-primary-500 mt-0.5" />
              <span className="text-sm text-ink-600">J'accepte les <Link to="/cgu" className="text-primary-600 hover:underline">conditions générales d'utilisation</Link> et la <Link to="/confidentialite" className="text-primary-600 hover:underline">politique de confidentialité</Link>.</span>
            </label>
            {(error || configurationError) && <p className="text-sm text-error" role="alert">{error || configurationError}</p>}
            <button type="submit" disabled={submitting || !!configurationError} className="btn-primary w-full">
              {submitting ? 'Création…' : 'Créer mon compte'} <ArrowRight className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3 text-xs text-ink-400">
              <span className="h-px flex-1 bg-ink-200" />ou<span className="h-px flex-1 bg-ink-200" />
            </div>
            <button type="button" disabled={submitting || !!configurationError} onClick={() => void handleGoogleSignUp()} className="btn-outline w-full">
              <GoogleMark />S’inscrire avec Google
            </button>
          </form>}

          <p className="mt-6 text-center text-sm text-ink-500">
            Déjà un compte ? <Link to="/login" className="font-semibold text-primary-600 hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-accent-600 text-white p-12 flex-col justify-center">
        <div className="max-w-md">
          <h2 className="font-display text-3xl font-bold">Rejoignez MOSALA</h2>
          <p className="mt-4 text-accent-50">La marketplace des services professionnels dans toute la République démocratique du Congo.</p>
          <ul className="mt-8 space-y-3">
            {['Inscription gratuite', 'Aucune carte bancaire requise', 'Profil vérifiable', 'Bascule client / prestataire'].map((f) => (
              <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-white" /> {f}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, isAdmin, configurationError } = useAuth();
  const params = new URLSearchParams(location.search);
  const requestedPath = params.get('next');
  const destination = getDestination(requestedPath);
  const providerError = params.get('error_description') ?? params.get('error');
  const [roleError, setRoleError] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !user) return;
    let active = true;
    const redirect = async () => {
      try {
        const admin = await isAdmin();
        const requestedAdminPath = requestedPath?.startsWith('/admin/') ? destination : null;
        if (active) navigate(admin ? requestedAdminPath ?? '/admin' : destination, { replace: true });
      } catch (error: unknown) {
        if (active) setRoleError(getErrorMessage(error));
      }
    };
    void redirect();
    return () => {
      active = false;
    };
  }, [loading, user, isAdmin, requestedPath, destination, navigate]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6 text-sm text-ink-600" role="status">Connexion à Google…</div>;
  }
  if (user) {
    if (roleError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6">
          <div className="card w-full max-w-md p-6 text-center">
            <h1 className="font-display text-xl font-bold text-ink-700">Redirection impossible</h1>
            <p className="mt-3 text-sm text-error" role="alert">{roleError}</p>
            <Link to="/login" className="btn-primary mt-5">Retour à la connexion</Link>
          </div>
        </div>
      );
    }
    return <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6 text-sm text-ink-600" role="status">Redirection vers MOSALA…</div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6">
      <div className="card w-full max-w-md p-6 text-center">
        <h1 className="font-display text-xl font-bold text-ink-700">Connexion Google impossible</h1>
        <p className="mt-3 text-sm text-error" role="alert">{configurationError || providerError || 'La connexion n’a pas abouti. Réessayez.'}</p>
        <Link to="/login" className="btn-primary mt-5">Retour à la connexion</Link>
      </div>
    </div>
  );
}

function GoogleMark() {
  return <span aria-hidden="true" className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-ink-200 text-xs font-bold text-primary-600">G</span>;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { resetPassword, updatePassword, passwordRecovery, configurationError } = useAuth();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      if (passwordRecovery) {
        await updatePassword(String(formData.get('password')));
        navigate('/login', { replace: true });
      } else {
        await resetPassword(String(formData.get('email')));
        setSent(true);
      }
    } catch (submitError: unknown) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-50 p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex"><Logo /></Link>
        {sent ? (
          <div className="mt-8 card p-8 text-center">
            <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-accent-50 text-accent-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-ink-700">Email envoyé</h1>
            <p className="mt-2 text-sm text-ink-500">Si un compte existe avec cet email, vous recevrez un lien de réinitialisation.</p>
            <button onClick={() => navigate('/login')} className="btn-primary w-full mt-6">Retour à la connexion</button>
          </div>
        ) : (
          <div className="mt-8 card p-8">
            <h1 className="font-display text-xl font-bold text-ink-700">Mot de passe oublié</h1>
            <p className="mt-2 text-sm text-ink-500">Saisissez votre email pour recevoir un lien de réinitialisation.</p>
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              {passwordRecovery ? (
                <div>
                  <label className="label">Nouveau mot de passe</label>
                  <input type="password" name="password" autoComplete="new-password" minLength={8} required className="input" placeholder="8 caractères minimum" />
                </div>
              ) : (
                <div>
                  <label className="label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                    <input type="email" name="email" autoComplete="email" required className="input pl-9" placeholder="vous@email.com" />
                  </div>
                </div>
              )}
              {(error || configurationError) && <p className="text-sm text-error" role="alert">{error || configurationError}</p>}
              <button type="submit" disabled={submitting || !!configurationError} className="btn-primary w-full">
                {submitting ? 'Traitement…' : passwordRecovery ? 'Modifier le mot de passe' : 'Envoyer le lien'}
              </button>
            </form>
            <p className="mt-4 text-center text-sm text-ink-500">
              <Link to="/login" className="text-primary-600 hover:underline">Retour à la connexion</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
