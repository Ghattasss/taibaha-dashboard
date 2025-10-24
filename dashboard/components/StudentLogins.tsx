import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Shield, ShieldCheck, Eye, GraduationCap, Users, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { fetchStudentLogins, fetchFacultyLogins, fetchBlackboardLogins, StudentLogin, blockFingerprint, unblockFingerprint } from '../lib/api';

const StudentLogins: React.FC = () => {
  const [studentLogins, setStudentLogins] = useState<StudentLogin[]>([]);
  const [facultyLogins, setFacultyLogins] = useState<StudentLogin[]>([]);
  const [blackboardLogins, setBlackboardLogins] = useState<StudentLogin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllLogins();
  }, []);

  const loadAllLogins = async () => {
    setLoading(true);
    try {
      const [studentData, facultyData, blackboardData] = await Promise.all([
        fetchStudentLogins(),
        fetchFacultyLogins(),
        fetchBlackboardLogins()
      ]);
      
      // Get top 10 for each type
      setStudentLogins(studentData.slice(0, 10));
      setFacultyLogins(facultyData.slice(0, 10));
      setBlackboardLogins(blackboardData.slice(0, 10));
    } catch (error) {
      console.error('Error loading logins:', error);
      toast.error('فشل في تحميل بيانات تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (fingerprintHash: string) => {
    try {
      const result = await blockFingerprint(fingerprintHash);
      if (result.success) {
        toast.success(result.message);
        // Reload data to get updated blocked status
        loadAllLogins();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error blocking fingerprint:', error);
      toast.error('فشل في حظر البصمة');
    }
  };

  const handleUnblock = async (fingerprintHash: string) => {
    try {
      const result = await unblockFingerprint(fingerprintHash);
      if (result.success) {
        toast.success(result.message);
        // Reload data to get updated blocked status
        loadAllLogins();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error unblocking fingerprint:', error);
      toast.error('فشل في إلغاء حظر البصمة');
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

  const renderLoginTable = (logins: StudentLogin[], title: string, icon: React.ReactNode) => (
    <Card className="bg-slate-900 border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-white flex items-center gap-2">
          {icon}
          {title}
        </h2>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="border-slate-800 hover:bg-transparent">
            <TableHead className="text-slate-400">الوقت</TableHead>
            <TableHead className="text-slate-400">معرف المستخدم</TableHead>
            <TableHead className="text-slate-400">البصمة</TableHead>
            <TableHead className="text-slate-400">IP</TableHead>
            <TableHead className="text-slate-400">البلد</TableHead>
            <TableHead className="text-slate-400">المدينة</TableHead>
            <TableHead className="text-slate-400">الرابط</TableHead>
            <TableHead className="text-slate-400">الحالة</TableHead>
            <TableHead className="text-slate-400">الإجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logins.map((login, index) => (
            <TableRow key={`${login.fingerprintHash}-${index}`} className="border-slate-800 hover:bg-slate-800/50">
              <TableCell className="text-slate-300">
                {formatTime(login.time)}
              </TableCell>
              <TableCell className="text-slate-300 font-medium">
                {login.studentId}
              </TableCell>
              <TableCell className="text-slate-300 font-mono text-sm">
                {login.fingerprintHash.substring(0, 8)}...
              </TableCell>
              <TableCell className="text-slate-300 font-mono">
                {login.ip || 'غير محدد'}
              </TableCell>
              <TableCell className="text-slate-300">
                {login.country || 'غير محدد'}
              </TableCell>
              <TableCell className="text-slate-300">
                {login.city || 'غير محدد'}
              </TableCell>
              <TableCell className="text-slate-300">
                {login.pageUrl ? (
                  <a 
                    href={login.pageUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-cyan-500 hover:text-cyan-400 text-sm underline"
                  >
                    عرض الرابط
                  </a>
                ) : (
                  'غير محدد'
                )}
              </TableCell>
              <TableCell>
                <Badge className={login.isBlocked ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-orange-500/10 text-orange-500 border-orange-500/20"}>
                  {login.isBlocked ? 'تم الحظر' : 'غير محظور'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Link to={`/login-details/${login.fingerprintHash}-${login.studentId}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-cyan-500 hover:text-cyan-400 text-xs"
                      onClick={() => {
                        console.log('Navigating to login details for fingerprint:', login.fingerprintHash, 'student:', login.studentId);
                      }}
                    >
                      <Eye className="h-3 w-3 ml-1" />
                      عرض التفاصيل
                    </Button>
                  </Link>
                  {login.isBlocked ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUnblock(login.fingerprintHash)}
                      className="bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20 text-xs"
                    >
                      <ShieldCheck className="h-3 w-3 ml-1" />
                      إلغاء الحظر
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBlock(login.fingerprintHash)}
                      className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs"
                    >
                      <Shield className="h-3 w-3 ml-1" />
                      حظر
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">آخر الزيارات للطلاب</h1>
      </div>

      {/* Student Logins */}
      {renderLoginTable(
        studentLogins, 
        "تسجيل دخول الطلاب", 
        <GraduationCap className="h-5 w-5 text-blue-400" />
      )}

      {/* Faculty Logins */}
      {renderLoginTable(
        facultyLogins, 
        "تسجيل دخول الأساتذة", 
        <Users className="h-5 w-5 text-green-400" />
      )}

      {/* Blackboard Logins */}
      {renderLoginTable(
        blackboardLogins, 
        "تسجيل دخول البلاك بورد", 
        <BookOpen className="h-5 w-5 text-purple-400" />
      )}
    </div>
  );
};

export default StudentLogins;
