import { useState } from 'react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Mail, Send, Settings, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export function EmailSettings() {
  const [emailConfig, setEmailConfig] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: '',
    smtpPassword: '',
    fromEmail: '',
    fromName: 'Honeypot Security System',
    enableNotifications: true,
    severityFilter: 'high',
    enableDailySummary: true,
    summaryTime: '09:00',
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  
  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    toast.success('تم حفظ الإعدادات بنجاح');
  };
  
  const handleTestEmail = async () => {
    if (!emailConfig.smtpUser || !emailConfig.fromEmail) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    setIsTesting(true);
    // Simulate sending test email
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsTesting(false);
    toast.success('تم إرسال بريد تجريبي بنجاح');
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl mb-2">إعدادات البريد الإلكتروني</h1>
        <p className="text-slate-400">تكوين إعدادات SMTP للحصول على تنبيهات فورية عند اكتشاف الهجمات</p>
      </div>
      
      {/* Info Card */}
      <Card className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Mail className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-white mb-2">ملاحظة مهمة</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              للحصول على تنبيهات فورية عبر البريد الإلكتروني، يجب تكوين إعدادات SMTP الخاصة بخادم البريد. يمكنك استخدام Gmail أو أي خدمة بريد أخرى. 
              <span className="text-cyan-400"> تأكد من تفعيل "السماح بالتطبيقات الأقل أماناً" في إعدادات Gmail أو استخدام App Password.</span>
            </p>
          </div>
        </div>
      </Card>
      
      {/* SMTP Settings */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-500" />
            <h2 className="text-white">إعدادات SMTP</h2>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="smtpHost" className="text-slate-300">SMTP Host</Label>
              <Input
                id="smtpHost"
                value={emailConfig.smtpHost}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="smtpPort" className="text-slate-300">SMTP Port</Label>
              <Input
                id="smtpPort"
                value={emailConfig.smtpPort}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: e.target.value })}
                placeholder="587"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="smtpUser" className="text-slate-300">اسم المستخدم / البريد الإلكتروني</Label>
              <Input
                id="smtpUser"
                type="email"
                value={emailConfig.smtpUser}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpUser: e.target.value })}
                placeholder="your-email@gmail.com"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="smtpPassword" className="text-slate-300">كلمة المرور / App Password</Label>
              <Input
                id="smtpPassword"
                type="password"
                value={emailConfig.smtpPassword}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpPassword: e.target.value })}
                placeholder="••••••••••••••••"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fromEmail" className="text-slate-300">البريد المرسل من</Label>
              <Input
                id="fromEmail"
                type="email"
                value={emailConfig.fromEmail}
                onChange={(e) => setEmailConfig({ ...emailConfig, fromEmail: e.target.value })}
                placeholder="alerts@honeypot.com"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="fromName" className="text-slate-300">اسم المرسل</Label>
              <Input
                id="fromName"
                value={emailConfig.fromName}
                onChange={(e) => setEmailConfig({ ...emailConfig, fromName: e.target.value })}
                placeholder="Honeypot Security System"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>
          </div>
        </div>
      </Card>
      
      {/* Notification Settings */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h2 className="text-white">إعدادات التنبيهات</h2>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white">تفعيل التنبيهات الفورية</p>
              <p className="text-slate-400 text-sm">إرسال بريد فوري عند اكتشاف هجوم</p>
            </div>
            <Switch
              checked={emailConfig.enableNotifications}
              onCheckedChange={(checked) => setEmailConfig({ ...emailConfig, enableNotifications: checked })}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="severityFilter" className="text-slate-300">إرسال تنبيه عند مستوى خطورة</Label>
            <Select
              value={emailConfig.severityFilter}
              onValueChange={(value) => setEmailConfig({ ...emailConfig, severityFilter: value })}
            >
              <SelectTrigger id="severityFilter" className="bg-slate-950 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-slate-700">
                <SelectItem value="all">جميع المستويات</SelectItem>
                <SelectItem value="low">Low وأعلى</SelectItem>
                <SelectItem value="medium">Medium وأعلى</SelectItem>
                <SelectItem value="high">High وأعلى</SelectItem>
                <SelectItem value="critical">Critical فقط</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="border-t border-slate-800 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white">تقرير يومي</p>
                <p className="text-slate-400 text-sm">إرسال ملخص يومي بجميع الهجمات</p>
              </div>
              <Switch
                checked={emailConfig.enableDailySummary}
                onCheckedChange={(checked) => setEmailConfig({ ...emailConfig, enableDailySummary: checked })}
              />
            </div>
            
            {emailConfig.enableDailySummary && (
              <div className="space-y-2">
                <Label htmlFor="summaryTime" className="text-slate-300">وقت إرسال التقرير</Label>
                <Input
                  id="summaryTime"
                  type="time"
                  value={emailConfig.summaryTime}
                  onChange={(e) => setEmailConfig({ ...emailConfig, summaryTime: e.target.value })}
                  className="bg-slate-950 border-slate-700 text-white"
                />
              </div>
            )}
          </div>
        </div>
      </Card>
      
      {/* Example Email Preview */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-white">معاينة البريد الإلكتروني</h2>
        </div>
        <div className="p-6">
          <div className="bg-white rounded-lg p-6 space-y-4">
            <div className="border-b border-slate-200 pb-4">
              <h3 className="text-xl text-slate-900">⚠️ تنبيه أمني: تم اكتشاف هجوم حرج</h3>
              <p className="text-sm text-slate-600 mt-1">من: {emailConfig.fromName || 'Honeypot Security System'}</p>
            </div>
            
            <div className="space-y-3 text-slate-900">
              <p>تم اكتشاف محاولة هجوم على نظام Honeypot الخاص بك:</p>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p><strong>نوع الهجوم:</strong> SQL Injection</p>
                <p><strong>مستوى الخطورة:</strong> Critical</p>
                <p><strong>عنوان IP:</strong> 192.0.2.45</p>
                <p><strong>الموقع:</strong> Moscow, Russia</p>
                <p><strong>الوقت:</strong> 2025-10-19 14:30:00</p>
              </div>
              
              <p className="text-sm text-slate-600">تم حظر الهجوم تلقائياً. يرجى مراجعة لوحة التحكم لمزيد من التفاصيل.</p>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-cyan-600 hover:bg-cyan-700 text-white"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
              جاري الحفظ...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 ml-2" />
              حفظ الإعدادات
            </>
          )}
        </Button>
        
        <Button
          onClick={handleTestEmail}
          disabled={isTesting}
          variant="outline"
          className="bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          {isTesting ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin ml-2" />
              جاري الإرسال...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 ml-2" />
              إرسال بريد تجريبي
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
