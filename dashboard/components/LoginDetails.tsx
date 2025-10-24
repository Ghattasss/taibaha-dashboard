import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ArrowLeft, MapPin, Clock, Shield, User, Globe, Navigation, ShieldOff, GraduationCap, Users, BookOpen } from 'lucide-react';
import { fetchStudentLogins, fetchFacultyLogins, fetchBlackboardLogins, StudentLogin, blockFingerprint, unblockFingerprint } from '../lib/api';
import { toast } from 'sonner';

export function LoginDetails() {
  const { id } = useParams();
  console.log('LoginDetails component loaded with ID:', id);
  
  // Parse the ID to get fingerprint and studentId
  const [fingerprintHash, studentId] = id ? id.split('-') : ['', ''];
  console.log('Parsed fingerprint:', fingerprintHash, 'studentId:', studentId);
  
  const [studentLogins, setStudentLogins] = useState<StudentLogin[]>([]);
  const [facultyLogins, setFacultyLogins] = useState<StudentLogin[]>([]);
  const [blackboardLogins, setBlackboardLogins] = useState<StudentLogin[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isUnblocking, setIsUnblocking] = useState(false);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        console.log('Loading login details for ID:', id);
        
        const [studentData, facultyData, blackboardData] = await Promise.all([
          fetchStudentLogins(),
          fetchFacultyLogins(),
          fetchBlackboardLogins()
        ]);
        
        console.log('Student data:', studentData);
        console.log('Faculty data:', facultyData);
        console.log('Blackboard data:', blackboardData);
        
        setStudentLogins(studentData);
        setFacultyLogins(facultyData);
        setBlackboardLogins(blackboardData);
        
        // Find the login by fingerprint hash AND student ID
        const allLogins = [...studentData, ...facultyData, ...blackboardData];
        console.log('All logins:', allLogins);
        console.log('Looking for fingerprint:', fingerprintHash, 'and studentId:', studentId);
        
        const foundLogin = allLogins.find(login => 
          login.fingerprintHash === fingerprintHash && login.studentId === studentId
        );
        console.log('Found login:', foundLogin);
        
        if (foundLogin) {
          // Use the isBlocked status from the API
          setIsBlocked(foundLogin.isBlocked);
        } else {
          console.error('Login not found with fingerprint:', fingerprintHash, 'and studentId:', studentId);
        }
      } catch (error) {
        console.error('Error loading login data:', error);
        toast.error('فشل في تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [id]);
  
  const allLogins = [...studentLogins, ...facultyLogins, ...blackboardLogins];
  const login = allLogins.find(l => 
    l.fingerprintHash === fingerprintHash && l.studentId === studentId
  );
  
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400">جاري تحميل البيانات...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!login) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">لم يتم العثور على الزيارة</p>
        <p className="text-slate-500 text-sm mt-2">Fingerprint: {fingerprintHash}</p>
        <p className="text-slate-500 text-sm">Student ID: {studentId}</p>
        <Link to="/student-logins">
          <Button className="mt-4">العودة للقائمة</Button>
        </Link>
      </div>
    );
  }
  
  const handleUnblock = async () => {
    setIsUnblocking(true);
    
    try {
      const result = await unblockFingerprint(login.fingerprintHash);
      
      if (result.success) {
        setIsBlocked(false);
        toast.success(`تم إلغاء حظر البصمة: ${login.fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated status
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error unblocking fingerprint:', error);
      toast.error('فشل في إلغاء حظر البصمة');
    } finally {
      setIsUnblocking(false);
    }
  };
  
  const handleBlock = async () => {
    setIsUnblocking(true);
    
    try {
      const result = await blockFingerprint(login.fingerprintHash);
      
      if (result.success) {
        setIsBlocked(true);
        toast.success(`تم حظر البصمة: ${login.fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated status
        window.location.reload();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error blocking fingerprint:', error);
      toast.error('فشل في حظر البصمة');
    } finally {
      setIsUnblocking(false);
    }
  };
  
  const getLoginTypeIcon = (type: string) => {
    switch (type) {
      case 'student': return <GraduationCap className="w-5 h-5 text-blue-500" />;
      case 'faculty': return <Users className="w-5 h-5 text-green-500" />;
      case 'blackboard': return <BookOpen className="w-5 h-5 text-purple-500" />;
      default: return <User className="w-5 h-5 text-gray-500" />;
    }
  };

  const getLoginTypeLabel = (type: string) => {
    switch (type) {
      case 'student': return 'طالب';
      case 'faculty': return 'أستاذ';
      case 'blackboard': return 'بلاك بورد';
      default: return type;
    }
  };

  const getLoginTypeColor = (type: string) => {
    switch (type) {
      case 'student': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'faculty': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'blackboard': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const formatTime = (timeString: string) => {
    if (timeString === '0001-01-01T00:00:00' || !timeString) {
      return 'غير محدد';
    }
    
    try {
      const date = new Date(timeString);
      return new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(date);
    } catch (error) {
      return 'غير محدد';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link to="/student-logins">
            <Button variant="outline" className="bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </Link>
          <div>
            <h1 className="text-white text-2xl">تفاصيل الزيارة - {login.studentId}</h1>
            <p className="text-slate-400">
              {formatTime(login.time)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getLoginTypeColor(login.loginType)}>
            {getLoginTypeLabel(login.loginType)}
          </Badge>
          {isBlocked ? (
            <Button
              onClick={handleUnblock}
              disabled={isUnblocking}
              variant="outline"
              className="bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20"
            >
              {isUnblocking ? (
                <>
                  <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin ml-2" />
                  جاري إلغاء الحظر...
                </>
              ) : (
                <>
                  <ShieldOff className="w-4 h-4 ml-2" />
                  إلغاء الحظر
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleBlock}
              disabled={isUnblocking}
              variant="outline"
              className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
            >
              {isUnblocking ? (
                <>
                  <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin ml-2" />
                  جاري الحظر...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 ml-2" />
                  حظر
                </>
              )}
            </Button>
          )}
        </div>
      </div>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-5 h-5 text-cyan-500" />
            <p className="text-slate-400 text-sm">معرف المستخدم</p>
          </div>
          <p className="text-white text-xl font-mono">{login.studentId}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-5 h-5 text-purple-500" />
            <p className="text-slate-400 text-sm">عنوان IP</p>
          </div>
          <p className="text-white text-xl font-mono">{login.ip || 'غير محدد'}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5 text-orange-500" />
            <p className="text-slate-400 text-sm">الموقع</p>
          </div>
          <p className="text-white text-xl">{login.city || 'غير محدد'}, {login.country || 'غير محدد'}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-green-500" />
            <p className="text-slate-400 text-sm">الحالة</p>
          </div>
          <Badge className={isBlocked ? "bg-green-500/10 text-green-500 border-green-500/20 text-lg" : "bg-orange-500/10 text-orange-500 border-orange-500/20 text-lg"}>
            {isBlocked ? 'تم الحظر' : 'غير محظور'}
          </Badge>
        </Card>
      </div>
      
      {/* Location Map Card */}
      {login.latitude !== 0 && login.longitude !== 0 && (
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-purple-500" />
            <h2 className="text-white">موقع المستخدم</h2>
          </div>
          
          {/* Custom Map Visualization */}
          <div className="relative h-96 bg-slate-950 rounded-lg overflow-hidden border border-slate-700">
            {/* World Map Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-cyan-500"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>
            
            {/* Map Content */}
            <div className="relative z-10 h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                {/* Pulsing Location Marker */}
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                  <div className="relative bg-blue-500 rounded-full p-4">
                    <Navigation className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                {/* Location Info */}
                <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-6 min-w-[300px]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">المدينة:</span>
                      <span className="text-white">{login.city || 'غير محدد'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">الدولة:</span>
                      <span className="text-white">{login.country || 'غير محدد'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">IP:</span>
                      <span className="text-cyan-400 font-mono">{login.ip || 'غير محدد'}</span>
                    </div>
                    <div className="pt-3 border-t border-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">الإحداثيات:</span>
                        <span className="text-purple-400 font-mono text-sm">
                          {login.latitude.toFixed(4)}, {login.longitude.toFixed(4)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Open in Maps Link */}
                <a
                  href={`https://www.google.com/maps?q=${login.latitude},${login.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 text-sm"
                >
                  <Globe className="w-4 h-4" />
                  فتح في خرائط Google
                </a>
              </div>
            </div>
          </div>
        </Card>
      )}
      
      {/* Login Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Login Info */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            {getLoginTypeIcon(login.loginType)}
            <h2 className="text-white">معلومات تسجيل الدخول</h2>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm mb-1">نوع تسجيل الدخول</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <Badge className={getLoginTypeColor(login.loginType)}>
                  {getLoginTypeLabel(login.loginType)}
                </Badge>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">معرف المستخدم</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-cyan-400">
                  {login.studentId}
                </code>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">البصمة</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-purple-400 text-sm break-all">
                  {login.fingerprintHash}
                </code>
              </div>
            </div>
            
            {login.pageUrl && (
              <div>
                <p className="text-slate-400 text-sm mb-1">رابط الصفحة</p>
                <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                  <a 
                    href={login.pageUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-orange-400 text-sm break-all hover:text-orange-300"
                  >
                    {login.pageUrl}
                  </a>
                </div>
              </div>
            )}
          </div>
        </Card>
        
        {/* Technical Details */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-green-500" />
            <h2 className="text-white">التفاصيل التقنية</h2>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm mb-1">عنوان IP</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-cyan-400 font-mono">
                  {login.ip || 'غير محدد'}
                </code>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">البلد</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-purple-400">
                  {login.country || 'غير محدد'}
                </code>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">المدينة</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-orange-400">
                  {login.city || 'غير محدد'}
                </code>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">الوقت</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-green-400">
                  {formatTime(login.time)}
                </code>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Geolocation Details */}
      <Card className="p-6 bg-slate-900 border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-purple-500" />
          <h2 className="text-white">تفاصيل الموقع الجغرافي</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-slate-400 text-sm">الدولة</p>
            <p className="text-white">{login.country || 'غير محدد'}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">المدينة</p>
            <p className="text-white">{login.city || 'غير محدد'}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">خط العرض</p>
            <p className="text-white font-mono">{login.latitude.toFixed(4)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">خط الطول</p>
            <p className="text-white font-mono">{login.longitude.toFixed(4)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
