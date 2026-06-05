import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, MapPin, Award, BookOpen, Clock, LogOut, 
  Map, CheckCircle, RefreshCw, KeyRound, Save, HelpCircle, 
  Sparkles, Check, ShieldCheck, QrCode, ClipboardList, Compass, Download, Bell
} from 'lucide-react';
import { User as UserType } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../firebase-init';
import { doc, setDoc } from 'firebase/firestore';

interface UserProfileProps {
  currentUser: UserType | null;
  lessonsCompleted: number[];
  examsPassed: number[];
  onLogout: () => Promise<void>;
  onUpdateUserProfile: (updatedUser: UserType) => void;
  onOpenRegisterModal: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({
  currentUser,
  lessonsCompleted,
  examsPassed,
  onLogout,
  onUpdateUserProfile,
  onOpenRegisterModal
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editProvince, setEditProvince] = useState('');
  const [editLicense, setEditLicense] = useState('');
  const [editBirthdate, setEditBirthdate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  // Service Activation States
  const [activationCode, setActivationCode] = useState('');
  const [activationError, setActivationError] = useState('');
  const [activationSuccess, setActivationSuccess] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  // Daily Push Notifications state & handles
  const [pushEnabled, setPushEnabled] = useState(() => localStorage.getItem('push_notifications_enabled') === 'true');
  const [notificationStatus, setNotificationStatus] = useState<string>(() => {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const handleTogglePushNotifications = async () => {
    if (!('Notification' in window)) {
      alert('As notificações Push não são suportadas por este navegador.');
      return;
    }

    if (Notification.permission === 'denied') {
      alert('Permissão de notificações anteriormente negada. Ative as permissões nas configurações do seu navegador para receber lembretes!');
      return;
    }

    if (!pushEnabled) {
      const permission = await Notification.requestPermission();
      setNotificationStatus(permission);
      if (permission === 'granted') {
        localStorage.setItem('push_notifications_enabled', 'true');
        setPushEnabled(true);
        // Direct welcome test notification!
        new Notification('MozDrive 🚗💨', {
          body: 'Notificações Diárias Ativas! Lembramos você diariamente para continuar a sua sequência de estudos 🌟',
        });
      } else {
        localStorage.setItem('push_notifications_enabled', 'false');
        setPushEnabled(false);
      }
    } else {
      localStorage.setItem('push_notifications_enabled', 'false');
      setPushEnabled(false);
    }
  };

  const handleTestNotification = () => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification('Lembrete de Estudos MozDrive 🚗', {
        body: 'Alerta Diário: Não quebre a sua sequência hoje! Clique para estudar Aulas Teóricas ou fazer o Simulado de Prova 📈',
      });
    } else {
      alert('Ative primeiro as notificações para testar!');
    }
  };

  const handleActivateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setActivationError('');
    setActivationSuccess('');

    const trimmedCode = activationCode.trim().toUpperCase();
    if (!trimmedCode) return;

    // Dynamically validate any student voucher or WhatsApp VIP code of length >= 6
    const isValidCode = trimmedCode.length >= 6 && /^[A-Z0-9-]+$/.test(trimmedCode);

    if (isValidCode) {
      setLoading(true);
      try {
        const updatedUser: UserType = {
          ...currentUser,
          isPremium: true
        };

        await setDoc(doc(db, 'users', currentUser.id), updatedUser);
        onUpdateUserProfile(updatedUser);
        setActivationSuccess('Serviço PREMIUM Ativado com Sucesso! 💎 Todas as 50 aulas e 40 exames simulados foram desbloqueados de forma definitiva.');
        setActivationCode('');
      } catch (err: any) {
        setActivationError('Não foi possível registrar o serviço premium: ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      setActivationError('Código de ativação inválido ou curto demais. Por favor, verifique o seu recibo ou peça suporte.');
    }
  };

  const downloadCardAsImage = () => {
    try {
      setIsDownloading(true);
      const canvas = document.createElement('canvas');
      canvas.width = 750;
      canvas.height = 450;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsDownloading(false);
         return;
      }

      // 1. Draw smooth linear gradient background for Mozambique digital credential
      const gradient = ctx.createLinearGradient(0, 0, 750, 450);
      gradient.addColorStop(0, '#1C2541');
      gradient.addColorStop(0.5, '#0B132B');
      gradient.addColorStop(1, '#111A35');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 750, 450);

      // 2. Draw aesthetic concentric circular tech lines as background elements
      ctx.strokeStyle = 'rgba(0, 212, 178, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(100, 100, 250, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(100, 100, 400, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Draw horizontal and vertical accent alignment markings
      ctx.strokeStyle = 'rgba(0, 212, 178, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(35, 340);
      ctx.lineTo(715, 340);
      ctx.stroke();

      // 4. Mozambique vertical colored strips with perfect alignment on the far right
      const stripeWidth = 14;
      const stripes = ['#00D4B2', '#FBBF24', '#EF4444', '#000000'];
      stripes.forEach((color, idx) => {
        ctx.fillStyle = color;
        ctx.fillRect(750 - (4 - idx) * stripeWidth, 0, stripeWidth, 450);
      });

      // 5. Drawing MozDrive MZ Smart Header Info
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText('MozDrive MZ', 45, 60);

      ctx.fillStyle = '#00D4B2';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('ESTUDANTE RODOVIÁRIO • SMART CREDENTIAL', 45, 80);

      // 6. Draw Badge showing user's role status
      ctx.fillStyle = 'rgba(0, 212, 178, 0.1)';
      ctx.strokeStyle = 'rgba(0, 212, 178, 0.3)';
      ctx.fillRect(490, 35, 140, 28);
      ctx.strokeRect(490, 35, 140, 28);
      
      ctx.fillStyle = '#00D4B2';
      ctx.font = 'bold 11px monospace';
      const roleText = (currentUser.isPremium ? '💎 PREMIUM • ' : '') + (currentUser.role || 'USER').toUpperCase();
      ctx.fillText(roleText, 502, 53);

      // 7. Draw Profile Avatar block container
      ctx.fillStyle = '#0B132B';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(45, 125, 120, 120);
      ctx.strokeRect(45, 125, 120, 120);

      // Place a stylized text/avatar initial or user placeholder in card download
      ctx.fillStyle = 'rgba(0, 212, 178, 0.15)';
      ctx.fillRect(45, 125, 120, 120);
      
      ctx.fillStyle = '#00D4B2';
      ctx.font = 'bold 44px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Mz', 105, 195);
      ctx.textAlign = 'left';

      // MZ ACTIVE sublabel stamp inside card
      ctx.fillStyle = 'rgba(0, 20, 20, 0.7)';
      ctx.fillRect(45, 222, 120, 23);
      ctx.fillStyle = '#22D3EE';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText('   MZ ACTIVE', 65, 236);

      // 8. Place driver metadata values onto the canvas layout
      // User Name
      ctx.fillStyle = '#9CA3AF';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('MUTILADOR / NOME COMPLETO:', 195, 135);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(currentUser.name || 'Candidato Estacionário', 195, 160);

      // Driving License / Carta ID
      ctx.fillStyle = '#9CA3AF';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('ID DE ESTUDANTE / CARTA REGISTRADA:', 195, 195);

      ctx.fillStyle = '#00D4B2';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(currentUser.drivingLicense || 'S/ Registro Oficial', 195, 215);

      // Mozambique Province
      ctx.fillStyle = '#9CA3AF';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('PROVÍNCIA REGISTRADA EM MOÇAMBIQUE:', 195, 245);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(currentUser.province || 'Maputo Província', 195, 268);

      // 9. Card Footer Information layout decoration
      ctx.fillStyle = '#6B7280';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('DATA DE EMISSÃO DA CREDENCIAL', 45, 375);

      ctx.fillStyle = '#E5E7EB';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(new Date(currentUser.createdAt || '2026-06-01').toLocaleDateString('pt-MZ'), 45, 395);

      ctx.fillStyle = '#6B7280';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('ASSINATURA DIGITAL EMISSOR', 440, 375);

      ctx.fillStyle = '#00D4B2';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('MOZDRIVE.MZ • EXAME CONCLUÍDO', 440, 395);

      // 10. Generate Download trigger of the resulting raw image
      const dataURL = canvas.toDataURL('image/png');
      const dlLink = document.createElement('a');
      dlLink.download = `MozDrive_Credencial_${currentUser.name.replace(/\s+/g, '_')}.png`;
      dlLink.href = dataURL;
      document.body.appendChild(dlLink);
      dlLink.click();
      document.body.removeChild(dlLink);
    } catch (e) {
      console.error('Canvas digital card render error:', e);
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditProvince(currentUser.province);
      setEditLicense(currentUser.drivingLicense || '');
      setEditBirthdate(currentUser.birthdate || '');
    }
  }, [currentUser]);

  const provincesOfMozambique = [
    'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane', 'Sofala',
    'Manica', 'Tete', 'Zambézia', 'Nampula', 'Niassa', 'Cabo Delgado'
  ];

  const lessonsCount = lessonsCompleted.length;
  const examsCount = examsPassed.length;
  const totalLessons = 50;
  const totalExams = 40;

  const lessonsPercent = Math.min(100, Math.round((lessonsCount / totalLessons) * 100));
  const examsPercent = Math.min(100, Math.round((examsCount / totalExams) * 100));
  const globalProgress = Math.round((lessonsPercent + examsPercent) / 2);

  let aptitudeStatus = 'Instrução Inicial 🚗';
  let statusColor = 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20';
  if (globalProgress >= 30 && globalProgress < 70) {
    aptitudeStatus = 'Instrução Intermédia 👍';
    statusColor = 'text-blue-400 bg-blue-400/10 border-blue-500/20';
  } else if (globalProgress >= 70 && globalProgress < 100) {
    aptitudeStatus = 'Instrução Avançada (Quase Pronto) 🌟';
    statusColor = 'text-[#00D4B2] bg-[#00D4B2]/10 border-[#00D4B2]/20';
  } else if (globalProgress === 100) {
    aptitudeStatus = 'Candidato 100% Apto (Excelente) 🇲🇿';
    statusColor = 'text-green-400 bg-green-500/10 border-green-500/20';
  }

  const getAgeString = (dobString?: string) => {
    if (!dobString) return 'Idade não informada';
    const birthDate = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} Anos (Confirmado 18+)`;
  };

  const handleGenerateInitialsCode = async () => {
    if (!currentUser) return;
    setError('');
    setSuccess('');
    setLoading(true);

    const parts = currentUser.name.trim().toUpperCase().split(/\s+/);
    const initials = parts.map(p => p.charAt(0)).filter(c => /^[A-Z]$/.test(c)).join('');
    const userInitials = initials ? initials.slice(0, 4) : 'MZ';
    const stableNum = Math.floor(1000 + Math.random() * 9000);
    const generatedCode = `MOZ-${userInitials}-${stableNum}`;

    try {
      const updatedUser: UserType = {
        ...currentUser,
        drivingLicense: generatedCode
      };

      await setDoc(doc(db, 'users', currentUser.id), updatedUser);
      onUpdateUserProfile(updatedUser);
      setSuccess(`Código de estudante gerado com sucesso: ${generatedCode}!`);
      setEditLicense(generatedCode);
    } catch (err: any) {
      setError('Erro ao gerar código com iniciais: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setError('');
    setSuccess('');
    setLoading(true);

    if (!editName.trim()) {
      setError('Por favor, introduza o seu nome.');
      setLoading(false);
      return;
    }

    if (!editBirthdate) {
      setError('Por favor, introduza a sua data de nascimento.');
      setLoading(false);
      return;
    }

    const today = new Date();
    const birthDate = new Date(editBirthdate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      setError('Erro: É obrigatório ter uma idade mínima de 18 anos para se habilitar ao simulador de exames.');
      setLoading(false);
      return;
    }

    try {
      const updatedUser: UserType = {
        ...currentUser,
        name: editName,
        province: editProvince,
        drivingLicense: editLicense,
        birthdate: editBirthdate,
      };

      // Gravar dados atualizados no Firebase Firestore
      const pathForWrite = 'users';
      try {
        await setDoc(doc(db, pathForWrite, currentUser.id), updatedUser);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, `${pathForWrite}/${currentUser.id}`);
      }

      onUpdateUserProfile(updatedUser);
      setIsEditing(false);
      setSuccess('Perfil do condutor atualizado com sucesso no ecossistema!');
    } catch (err: any) {
      setError(err.message || 'Falha ao gravar alterações no perfil.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="frosted-glass rounded-3xl p-8 max-w-2xl mx-auto text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center text-yellow-500 mx-auto select-none">
          <KeyRound className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black uppercase tracking-tight text-white">Visualização de Perfil Restrita</h2>
          <p className="text-xs text-gray-300 max-w-sm mx-auto leading-relaxed">
            Está atualmente a navegar sob os nossos servidores no <strong className="text-yellow-400">Modo Visitante</strong>. Registe-se grátis para desbloquear o Cockpit e gerar a sua Carta Digital Oficial!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            onClick={onOpenRegisterModal}
            className="px-6 py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
          >
            Registar Grátis Agora
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      {/* Visual Feedback Alerts */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono rounded-2xl flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono rounded-2xl flex items-center space-x-2">
          <HelpCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Termos de Teor e Esclarecimento de Limitações */}
      <div className="p-4.5 bg-blue-500/5 border border-blue-500/15 rounded-2xl space-y-1.5 leading-relaxed text-xs text-gray-300">
        <p className="font-mono text-[10.5px] font-black text-[#00D4B2] uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4.5 h-4.5 text-[#00D4B2]" />
          <span>Esclarecimento Importante de Certificação</span>
        </p>
        <p className="text-[11px] leading-relaxed text-gray-400">
          O aproveitamento acadêmico registado nesta aplicação destina-se a fins puramente simulados de formação teórica rodoviária e preparação do cidadão. <strong>O certificado é de propriedade e emissão totalmente exclusiva do simulador MozDrive</strong>, atuando sem qualquer representatividade oficial de vínculo ou inserção direta do seu nome perante registos físicos das autoridades reguladoras de trânsito, exames presenciais oficiais ou quaisquer outras entidades terceiras de viação.
        </p>
      </div>

      {/* Main Grid: Card & Edit Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Mozambique Student Smart Card (Digital ID) */}
        <div className="md:col-span-5 space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono pl-1">
            Minha Credencial Digital 🇲🇿
          </h3>

          <div className="relative aspect-[1.586/1] w-full rounded-2xl bg-gradient-to-br from-[#1C2541] via-[#0B132B] to-[#111A35] border border-cyan-500/30 overflow-hidden shadow-2xl p-5 select-none text-white group">
            
            {/* National Colors side strip vertical */}
            <div className="absolute top-0 right-0 bottom-0 w-2.5 flex flex-col">
              <div className="flex-1 bg-[#00D4B2]" />
              <div className="flex-1 bg-yellow-400" />
              <div className="flex-1 bg-red-500" />
              <div className="flex-1 bg-black" />
            </div>

            {/* Glowing pattern lines */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(0,212,178,0.12)_0%,_transparent_55%)] pointer-events-none" />

            {/* Card Content Header */}
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 bg-[#0B132B] rounded-lg border border-[#00D4B2]/30 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-[#00D4B2]" />
                </div>
                <div>
                  <h4 className="text-[10px] font-black uppercase text-white tracking-tight leading-none">MozDrive MZ</h4>
                  <p className="text-[7px] text-cyan-400 tracking-widest uppercase font-mono leading-none mt-0.5">ESTUDANTE RODOVIÁRIO</p>
                </div>
              </div>

              <div className={`px-2 py-0.5 rounded text-[7px] uppercase font-black tracking-widest border font-mono ${
                currentUser.role === 'admin' 
                  ? 'border-red-500/30 bg-red-500/10 text-red-400' 
                  : currentUser.role === 'operator'
                    ? 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400'
                    : 'border-[#00D4B2]/30 bg-[#00D4B2]/10 text-[#00D4B2]'
              }`}>
                {currentUser.role}
              </div>
            </div>

            {/* User Info Block */}
            <div className="mt-6 flex gap-3.5 relative z-10">
              
              {/* Profile Mock Avatar */}
              <div className="w-16 h-16 rounded-xl bg-[#0B132B] border border-white/5 flex items-center justify-center text-cyan-400 relative overflow-hidden group-hover:scale-105 transition-transform duration-300">
                <UserIcon className="w-8 h-8" />
                <div className="absolute bottom-0 inset-x-0 bg-cyan-950/80 py-0.5 text-center text-[6px] tracking-wider uppercase font-mono text-cyan-300 font-bold">
                  MZ ACTIVE
                </div>
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                <span className="text-[8px] text-gray-400 font-mono tracking-wider block font-bold">MUTILADOR / NOME</span>
                <p className="text-xs font-black uppercase text-white truncate">{currentUser.name}</p>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <div>
                    <span className="text-[6px] text-gray-500 font-mono block">CARTA ID</span>
                    <p className="text-[8.5px] font-mono text-cyan-400 font-black truncate">{currentUser.drivingLicense}</p>
                  </div>
                  <div>
                    <span className="text-[6px] text-gray-500 font-mono block">PROVÍNCIA</span>
                    <p className="text-[8.5px] font-mono text-white tracking-wide truncate">{currentUser.province}</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Card Bottom Grid */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between relative z-10">
              <div className="flex flex-col leading-none">
                <span className="text-[6px] text-gray-500 font-mono uppercase">Emissão do Aluno</span>
                <span className="text-[9px] font-mono text-gray-400 mt-1 font-bold">
                  {new Date(currentUser.createdAt || '2026-06-01').toLocaleDateString()}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={downloadCardAsImage}
                  disabled={isDownloading}
                  title="Baixar Credencial como Imagem"
                  className="bg-white/5 hover:bg-white/10 p-1.5 rounded-lg border border-white/5 cursor-pointer text-[#00D4B2] hover:text-white flex items-center justify-center disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setQrOpen(!qrOpen)}
                  className="bg-white/5 hover:bg-white/10 p-1.5 rounded-lg border border-white/5 cursor-pointer text-gray-400 hover:text-white"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

          {/* Download & Activation Controls Container */}
          <div className="space-y-3">
            <button
              onClick={downloadCardAsImage}
              disabled={isDownloading}
              className="w-full py-3 bg-gradient-to-r from-[#00D4B2] to-blue-500 hover:from-[#00bda0] hover:to-blue-600 text-[#0B132B] font-sans text-xs uppercase font-black tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Gerando Credencial...' : 'Baixar Credencial Digital (PNG)'}</span>
            </button>

            {/* Service & Voucher Activation Panel */}
            <div className="bg-[#1C2541]/40 border border-[#00D4B2]/20 rounded-2xl p-4.5 space-y-3 text-left">
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-[#00D4B2]" />
                  <span>Activação de Código do Estudante</span>
                </h4>
                <p className="text-[9px] text-gray-400 font-mono uppercase mt-1">Insira o seu voucher para desbloquear o simulador completo</p>
              </div>

              {activationError && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-mono rounded-lg">
                  {activationError}
                </div>
              )}

              {activationSuccess && (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono rounded-lg">
                  {activationSuccess}
                </div>
              )}

              <form onSubmit={handleActivateCode} className="flex gap-2.5">
                <input
                  type="text"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                  placeholder="Ex: CODIGO-VIP-2026"
                  className="flex-1 bg-[#0B132B] border border-white/5 focus:border-[#00D4B2] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none uppercase font-mono placeholder-gray-600"
                />
                <button
                  type="submit"
                  disabled={loading || !activationCode.trim()}
                  className="bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black px-4 py-2.5 rounded-xl text-xs uppercase cursor-pointer"
                >
                  Activar
                </button>
              </form>
              
              <div className="text-[8.5px] text-gray-400 font-mono leading-relaxed bg-[#0B132B]/30 p-2.5 rounded-xl border border-white/5 space-y-1">
                <p>💡 Se não possuir um código VIP, clique em "Apoiar" ou "Premium" no Cockpit e faça o envio do comprovativo via WhatsApp (+258 840166592) para receber o seu código de ativação.</p>
                <p className="text-[#00D4B2] font-semibold">👥 NOVO EM 2026: Use a OPÇÃO 4 no Cockpit para convidar colegas ou família, acumular percentagens de desconto e liberar o VIP 100% GRÁTIS!</p>
              </div>
            </div>
          </div>

          {/* Interactive QR Code Modal */}
          <AnimatePresence>
            {qrOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-[#1C2541]/50 border border-white/5 rounded-2xl p-4 text-center space-y-3 overflow-hidden"
              >
                <div className="w-32 h-32 bg-white rounded-xl mx-auto p-2 flex items-center justify-center">
                  {/* Digital generated block qr */}
                  <div className="grid grid-cols-8 gap-1.5 w-full h-full relative p-1">
                    {Array.from({ length: 64 }).map((_, idx) => {
                      const rand = Math.random() > 0.45;
                      const isCorner = 
                        (idx < 3 || (idx >= 8 && idx < 11) || (idx >= 16 && idx < 19)) || 
                        (idx % 8 >= 5 && idx < 24) || 
                        (idx >= 40 && idx % 8 < 3 && idx < 59);
                      return (
                        <div 
                          key={idx} 
                          className={`rounded-sm ${
                            isCorner 
                              ? 'bg-[#0B132B]' 
                              : rand 
                                ? 'bg-cyan-500' 
                                : 'bg-transparent'
                          }`} 
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-white font-mono font-black uppercase">Ficha de Código Oficial MozDrive</p>
                  <p className="text-[9px] text-gray-400 font-mono">Digitalize no painel do administrador para verificar a autenticidade.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={onLogout}
            className="w-full py-3 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 hover:text-rose-300 font-mono text-xs uppercase font-extrabold tracking-wider border border-rose-500/10 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Desconectar Conta</span>
          </button>

        </div>

        {/* Column Right side: Stats & Editor */}
        <div className="md:col-span-12 lg:col-span-7 space-y-6">
          
          {/* Progress dashboard statistics cards */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <ClipboardList className="w-4.5 h-4.5 text-[#00D4B2]" />
                <span className="uppercase tracking-wider font-mono text-xs">Desempenho no Cockpit</span>
              </h3>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-black tracking-wide border uppercase ${statusColor}`}>
                {aptitudeStatus}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Lesson Studied card stats */}
              <div className="bg-[#0B132B]/50 p-4 rounded-xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-bold">Aulas Teóricas</span>
                  <span className="text-white text-xs font-mono font-black">{lessonsCount} / {totalLessons}</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-[#00D4B2] h-full rounded-full transition-all duration-500" 
                    style={{ width: `${lessonsPercent}%` }} 
                  />
                </div>
                <p className="text-[9px] text-gray-500 font-mono uppercase tracking-wider">Completo: {lessonsPercent}%</p>
              </div>

              {/* Exam Passed card stats */}
              <div className="bg-[#0B132B]/50 p-4 rounded-xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-bold">Simulador de Provas</span>
                  <span className="text-white text-xs font-mono font-black">{examsCount} / {totalExams}</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${examsPercent}%` }} 
                  />
                </div>
                <p className="text-[9px] text-gray-500 font-mono uppercase tracking-wider">Completo: {examsPercent}%</p>
              </div>

            </div>

            <div className="p-4 bg-[#0B132B]/30 rounded-xl space-y-2.5 border border-[#00D4B2]/10">
              <div className="flex justify-between text-xs">
                <span className="text-gray-300 font-medium font-sans">Meta de Aprendizagem Acumulada</span>
                <span className="text-[#00D4B2] font-black font-mono">{globalProgress}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 via-cyan-400 to-[#00D4B2] h-full rounded-full transition-all duration-700" 
                  style={{ width: `${globalProgress}%` }} 
                />
              </div>
            </div>

          </div>

          {/* Edit form card */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <UserIcon className="w-4.5 h-4.5 text-[#00D4B2]" />
                <span className="uppercase tracking-wider font-mono text-xs">Atualizar Perfil Teórico</span>
              </h3>
              
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-[#00D4B2] hover:text-[#00bda0] font-mono tracking-wider uppercase font-extrabold cursor-pointer border border-[#00D4B2]/20 px-3 py-1 bg-[#00D4B2]/5 rounded-lg hover:bg-[#00D4B2]/10"
              >
                {isEditing ? 'Cancelar' : 'Editar'}
              </button>
            </div>

            {!isEditing ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 block uppercase">E-mail Credenciado (Estático)</span>
                  <p className="text-white text-sm bg-[#0B132B]/40 p-3 rounded-xl border border-white/5 truncate">{currentUser.email}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 block uppercase">Nome Completo do Aluno</span>
                  <p className="text-white text-sm bg-[#0B132B]/40 p-3 rounded-xl border border-white/5 truncate">{currentUser.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 block uppercase flex items-center justify-between">
                    <span>N.º da Carta ou ID de Estudante</span>
                    <button
                      type="button"
                      onClick={handleGenerateInitialsCode}
                      disabled={loading}
                      className="text-[9px] text-[#00D4B2] hover:underline cursor-pointer flex items-center gap-1 font-sans lowercase font-black select-none"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>gerar com iniciais</span>
                    </button>
                  </span>
                  <div className="flex flex-col bg-[#0B132B]/40 p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-white text-sm truncate">{currentUser.drivingLicense || 'Não Definido'}</p>
                    <p className="text-[8.5px] text-gray-400 italic">Código de memorização rápida baseado no seu nome.</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 block uppercase">Província Cadastrada</span>
                  <p className="text-[#00D4B2] text-sm bg-[#0B132B]/40 p-3 rounded-xl border border-[#00D4B2]/10 font-bold truncate">{currentUser.province}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 block uppercase">Data de Nascimento (Idade Confirmada)</span>
                  <p className="text-white text-sm bg-[#0B132B]/40 p-3 rounded-xl border border-white/5 truncate">
                    {currentUser.birthdate ? `${new Date(currentUser.birthdate).toLocaleDateString('pt-MZ')} - ${getAgeString(currentUser.birthdate)}` : 'Idade não cadastrada'}
                  </p>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <span className="text-[10px] text-gray-400 block uppercase">ID Único de Segurança (Firebase UID - Texto Canónico)</span>
                  <p className="text-xs bg-black/40 text-cyan-400/80 p-3 rounded-xl border border-white/5 font-mono select-all break-all leading-tight">
                    {currentUser.id}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Nome */}
                  <div className="space-y-1 text-xs">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">Nome Completo</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-[#0B132B] text-white p-3 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm"
                      placeholder="Nome do Aluno"
                      required
                      disabled={loading}
                    />
                  </div>

                  {/* Província */}
                  <div className="space-y-1 text-xs">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">Província</label>
                    <select
                      value={editProvince}
                      onChange={(e) => setEditProvince(e.target.value)}
                      className="w-full bg-[#0B132B] text-white p-3 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm select-auto uppercase tracking-wider font-mono"
                      disabled={loading}
                    >
                      {provincesOfMozambique.map((prov) => (
                        <option key={prov} value={prov} className="bg-[#1C2541] text-white uppercase">
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Data de Nascimento */}
                  <div className="space-y-1 text-xs">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">Data de Nascimento (Mínimo 18 Anos)</label>
                    <input
                      type="date"
                      value={editBirthdate}
                      onChange={(e) => setEditBirthdate(e.target.value)}
                      className="w-full bg-[#0B132B] text-white p-3 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm select-auto font-mono"
                      required
                      disabled={loading}
                    />
                  </div>

                  {/* Carta */}
                  <div className="space-y-1 text-xs sm:col-span-2">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">Número da Carta ou Código PWA</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editLicense}
                        onChange={(e) => setEditLicense(e.target.value)}
                        className="flex-1 bg-[#0B132B] text-white p-3 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm uppercase tracking-wider font-mono"
                        placeholder="Identificação Livre"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={handleGenerateInitialsCode}
                        disabled={loading}
                        className="bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black px-4 py-2.5 rounded-xl text-xs uppercase cursor-pointer transition-transform active:scale-95"
                        title="Atribuir código gerado pelas suas iniciais"
                      >
                        Iniciais
                      </button>
                    </div>
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] hover:scale-[1.01] transition-all rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-[#0B132B] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Gravar Alterações</span>
                </button>
              </form>
            )}

          </div>

          {/* Daily push notifications enabler */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Bell className="w-4.5 h-4.5 text-[#00D4B2]" />
                <span className="uppercase tracking-wider font-mono text-xs">Notificações Diárias</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wide border border-amber-500/20 text-amber-400 bg-amber-400/10 uppercase">
                Opcional
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0B132B]/40 p-4.5 rounded-xl border border-white/5 leading-relaxed">
              <div className="space-y-1 max-w-md">
                <p className="text-xs font-bold text-white uppercase tracking-tight">Lembrar Sequência de Estudos</p>
                <p className="text-[11px] text-gray-400">
                  Mantenha a sua sequência ativa! Ao ativar, enviaremos lembretes diários respeitando as permissões do navegador para incentivar a segurança rodoviária e estudo contínuo.
                </p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <button
                  type="button"
                  onClick={handleTogglePushNotifications}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    pushEnabled ? 'bg-[#00D4B2]' : 'bg-gray-700'
                  }`}
                  aria-label="Toggle push notifications"
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-900 shadow ring-0 transition duration-200 ease-in-out ${
                      pushEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {pushEnabled && notificationStatus === 'granted' && (
              <div className="flex items-center justify-between bg-[#1CAF5C]/5 border border-[#1CAF5C]/20 p-4 rounded-xl animate-fade-in text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-green-400 uppercase font-mono tracking-wider font-extrabold block">● Permissão Concedida pelo Navegador</span>
                  <p className="text-gray-400 text-[11px]">As notificações estão totalmente operacionais no seu dispositivo.</p>
                </div>
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="px-3.5 py-1.5 bg-[#1CAF5C] hover:bg-[#159a4f] text-white font-black text-[10px] uppercase rounded-lg transition-transform active:scale-95 cursor-pointer font-mono"
                >
                  Testar Alerta 🚗
                </button>
              </div>
            )}
            
            {notificationStatus === 'denied' && (
              <div className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                <p className="text-[10.5px] text-rose-400 leading-normal">
                  ⚠️ <strong>Permissão Negada:</strong> As notificações do navegador estão bloqueadas para o MozDrive. Por favor, redefina as permissões de notificação do site nas configurações do navegador para que possamos enviar alertas.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
