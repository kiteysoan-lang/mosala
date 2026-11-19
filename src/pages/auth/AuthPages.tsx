import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

export function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-6 bg-ink-50">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex"><Logo /></Link>
          <h1 className="mt-8 font-display text-2xl font-bold text-ink-700">Connexion</h1>
          <p className="mt-1 text-sm text-ink-500">Accédez à votre espace client et prestataire.</p>

          <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); navigate('/client'); }}>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type="email" required className="input pl-9" placeholder="vous@email.com" defaultValue="jean.k@gmail.com" />
              </div>
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type={showPassword ? 'text' : 'password'} required className="input pl-9 pr-9" placeholder="••••••••" defaultValue="password" />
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
            <button type="submit" className="btn-primary w-full">Se connecter <ArrowRight className="h-4 w-4" /></button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Pas encore de compte ? <Link to="/register" className="font-semibold text-primary-600 hover:underline">Créer un compte</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-primary-500 text-white p-12 flex-col justify-center">
        <div className="max-w-md">
          <h2 className="font-display text-3xl font-bold">Un compte. Deux espaces.</h2>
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
  const [showPassword, setShowPassword] = useState(false);
  const [isProvider, setIsProvider] = useState(false);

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

          <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); navigate(isProvider ? '/provider' : '/client'); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Prénom</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input required className="input pl-9" placeholder="Jean" />
                </div>
              </div>
              <div>
                <label className="label">Nom</label>
                <input required className="input" placeholder="Kabongo" />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type="email" required className="input pl-9" placeholder="vous@email.com" />
              </div>
            </div>
            <div>
              <label className="label">Téléphone (WhatsApp)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input required className="input pl-9" placeholder="+243 890 000 000" />
              </div>
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input type={showPassword ? 'text' : 'password'} required className="input pl-9 pr-9" placeholder="••••••••" />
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
              <input type="checkbox" required className="h-4 w-4 rounded text-primary-500 mt-0.5" />
              <span className="text-sm text-ink-600">J'accepte les <Link to="/cgu" className="text-primary-600 hover:underline">conditions générales d'utilisation</Link> et la <Link to="/confidentialite" className="text-primary-600 hover:underline">politique de confidentialité</Link>.</span>
            </label>
            <button type="submit" className="btn-primary w-full">Créer mon compte <ArrowRight className="h-4 w-4" /></button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Déjà un compte ? <Link to="/login" className="font-semibold text-primary-600 hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-accent-600 text-white p-12 flex-col justify-center">
        <div className="max-w-md">
          <h2 className="font-display text-3xl font-bold">Rejoignez MOSALA</h2>
          <p className="mt-4 text-accent-50">La marketplace des services professionnels à Matadi et dans tout le Kongo-Central.</p>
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

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);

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
            <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input type="email" required className="input pl-9" placeholder="vous@email.com" />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">Envoyer le lien</button>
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
