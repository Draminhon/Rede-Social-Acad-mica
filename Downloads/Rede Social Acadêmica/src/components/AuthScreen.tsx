import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { GraduationCap, Loader2, AlertCircle } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { supabase } from '../lib/supabase';
import { signUp } from '../lib/api';
import { toast } from 'sonner';

interface AuthScreenProps {
  onLogin: (userId: string, accessToken: string) => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [bio, setBio] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signupError, setSignupError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(''); // Limpar erro anterior
    setIsLoading(true);

    try {
      console.log('Attempting login for:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('Login response:', { data, error });

      if (error) {
        console.error('Login error details:', error);
        const errorMessage = error.message === 'Invalid login credentials' 
          ? 'Email ou senha incorretos' 
          : error.message || 'Erro ao fazer login';
        
        setLoginError(errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
        return;
      }

      if (data.session) {
        console.log('Login successful, user ID:', data.user.id);
        localStorage.setItem('supabase_access_token', data.session.access_token);
        setLoginError('');
        onLogin(data.user.id, data.session.access_token);
        toast.success('Login realizado com sucesso!');
      } else {
        console.error('No session returned from login');
        const errorMsg = 'Erro ao criar sessão';
        setLoginError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMsg = 'Erro ao fazer login';
      setLoginError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(''); // Limpar erro anterior
    
    console.log('=== SIGNUP BUTTON CLICKED ===');
    console.log('Form values:', { email, name, course, bio });
    
    if (!name.trim() || !course.trim()) {
      console.log('Validation failed: missing required fields');
      const errorMsg = 'Por favor, preencha todos os campos obrigatórios';
      setSignupError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    // Validate institutional email
    if (!email.endsWith('.edu') && !email.includes('universidade') && !email.includes('uni')) {
      console.log('Validation failed: invalid institutional email');
      const errorMsg = 'Por favor, use um email institucional válido (.edu, universidade, uni)';
      setSignupError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    setIsLoading(true);
    console.log('Starting signup process...');

    try {
      console.log('Attempting signup for:', email);
      
      const response = await signUp(email, password, name, course, bio);
      
      console.log('Signup response:', response);
      
      if (response.user) {
        setSignupError('');
        toast.success('Conta criada! Faça login para continuar.');
        setTab('login');
        setPassword(''); // Clear password for security
      } else {
        const errorMsg = 'Erro ao criar conta - resposta inválida';
        setSignupError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      const errorMsg = error.message || 'Erro ao criar conta';
      setSignupError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      });

      if (error) {
        // If demo user doesn't exist, try to create it
        toast.info('Criando usuário demo...');
        
        const demoData = {
          'maria.silva@universidade.edu': { name: 'Maria Silva', course: 'Ciência da Computação', password: 'demo123' },
          'ana.costa@universidade.edu': { name: 'Ana Costa', course: 'Engenharia', password: 'demo123' },
          'carlos.mendes@universidade.edu': { name: 'Prof. Carlos Mendes', course: 'Docente', password: 'demo123' }
        };

        const userData = demoData[demoEmail as keyof typeof demoData];
        if (userData) {
          await signUp(demoEmail, userData.password, userData.name, userData.course, '');
          
          // Try login again
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: demoEmail,
            password: userData.password,
          });

          if (loginError) {
            toast.error('Erro ao fazer login com usuário demo');
            setIsLoading(false);
            return;
          }

          if (loginData.session) {
            localStorage.setItem('supabase_access_token', loginData.session.access_token);
            onLogin(loginData.user.id, loginData.session.access_token);
            toast.success('Login realizado com sucesso!');
          }
        }
        return;
      }

      if (data.session) {
        localStorage.setItem('supabase_access_token', data.session.access_token);
        onLogin(data.user.id, data.session.access_token);
        toast.success('Login realizado com sucesso!');
      }
    } catch (error) {
      console.error('Demo login error:', error);
      toast.error('Erro ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <GraduationCap className="size-12 text-indigo-600 mr-3" />
          <div>
            <h1 className="text-indigo-600">Campus Social</h1>
            <p className="text-gray-500 text-sm">Sua rede social universitária</p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={(v) => {
          setTab(v as 'login' | 'signup');
          setLoginError('');
          setSignupError('');
        }}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Criar Conta</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertCircle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-red-800">{loginError}</p>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="login-email">Email Institucional</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="seu.nome@universidade.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setLoginError(''); // Limpar erro ao digitar
                  }}
                  required
                  disabled={isLoading}
                  className={loginError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Senha</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError(''); // Limpar erro ao digitar
                  }}
                  required
                  disabled={isLoading}
                  className={loginError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignUp} className="space-y-4">
              {signupError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertCircle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-red-800">{signupError}</p>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="signup-name">Nome Completo *</Label>
                <Input
                  id="signup-name"
                  type="text"
                  placeholder="Seu nome completo"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSignupError('');
                  }}
                  required
                  disabled={isLoading}
                  className={signupError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email Institucional *</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="seu.nome@universidade.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSignupError('');
                  }}
                  required
                  disabled={isLoading}
                  className={signupError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Senha *</Label>
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSignupError('');
                  }}
                  required
                  minLength={6}
                  disabled={isLoading}
                  className={signupError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-course">Curso *</Label>
                <Input
                  id="signup-course"
                  type="text"
                  placeholder="Ex: Ciência da Computação"
                  value={course}
                  onChange={(e) => {
                    setCourse(e.target.value);
                    setSignupError('');
                  }}
                  required
                  disabled={isLoading}
                  className={signupError ? 'border-red-300 focus-visible:ring-red-500' : ''}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-bio">Biografia (opcional)</Label>
                <Textarea
                  id="signup-bio"
                  placeholder="Conte um pouco sobre você..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  disabled={isLoading}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Criando conta...
                  </>
                ) : (
                  'Criar Conta'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Login rápido para demonstração:</p>
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full text-left justify-start"
              onClick={() => handleDemoLogin('maria.silva@universidade.edu', 'demo123')}
              disabled={isLoading}
            >
              👩‍🎓 Maria Silva (Aluna)
            </Button>
            <Button
              variant="outline"
              className="w-full text-left justify-start"
              onClick={() => handleDemoLogin('ana.costa@universidade.edu', 'demo123')}
              disabled={isLoading}
            >
              👤 Ana Costa (Centro Acadêmico)
            </Button>
            <Button
              variant="outline"
              className="w-full text-left justify-start"
              onClick={() => handleDemoLogin('carlos.mendes@universidade.edu', 'demo123')}
              disabled={isLoading}
            >
              👨‍🏫 Prof. Carlos (Staff)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}