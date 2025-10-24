import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Link2, Copy, CheckCircle2, TrendingUp, ExternalLink } from 'lucide-react';
import { fetchEndpointStats, EndpointStats } from '../lib/api';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export function HoneypotLinks() {
  const [endpointStats, setEndpointStats] = useState<EndpointStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const stats = await fetchEndpointStats();
        setEndpointStats(stats);
      } catch (error) {
        console.error('Error loading endpoint stats:', error);
        toast.error('فشل في تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  const totalHits = endpointStats?.totalVisits || 0;
  const activeLinks = endpointStats?.endpointDetails.filter(e => e.visitCount > 0).length || 0;
  
  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('تم نسخ الرابط');
    setTimeout(() => setCopiedId(null), 2000);
  };
  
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
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl mb-2">إحصائيات النقاط</h1>
        <p className="text-slate-400">قائمة بجميع نقاط الوصول في النظام والإحصائيات الخاصة بها</p>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">إجمالي النقاط</p>
              <p className="text-white text-3xl mt-2">{endpointStats?.totalEndpoints || 0}</p>
              <p className="text-slate-400 text-sm mt-1">نقاط نشطة: {activeLinks}</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <Link2 className="w-6 h-6 text-cyan-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">إجمالي الزيارات</p>
              <p className="text-white text-3xl mt-2">{totalHits}</p>
              <p className="text-green-500 text-sm mt-1">زيارات حقيقية</p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">متوسط الزيارات</p>
              <p className="text-white text-3xl mt-2">{endpointStats?.averageVisitsPerEndpoint.toFixed(1) || '0'}</p>
              <p className="text-slate-400 text-sm mt-1">لكل نقطة</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-purple-500" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Endpoints Table */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-white">قائمة النقاط</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">#</TableHead>
              <TableHead className="text-slate-400">النقطة</TableHead>
              <TableHead className="text-slate-400">الطريقة</TableHead>
              <TableHead className="text-slate-400">النوع</TableHead>
              <TableHead className="text-slate-400">عدد الزيارات</TableHead>
              <TableHead className="text-slate-400">النسبة</TableHead>
              <TableHead className="text-slate-400">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {endpointStats?.endpointDetails.map((endpoint, index) => (
              <TableRow key={endpoint.endpoint} className="border-slate-800 hover:bg-slate-800/50">
                <TableCell className="text-slate-400">{index + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-cyan-500" />
                    <code className="text-cyan-400 text-sm">{endpoint.endpoint}</code>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={
                    endpoint.method === 'GET' 
                      ? 'bg-green-500/10 text-green-400 border-green-500/20'
                      : endpoint.method === 'POST'
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                  }>
                    {endpoint.method}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">
                    {endpoint.endpointType}
                  </Badge>
                </TableCell>
                <TableCell className="text-white">{endpoint.visitCount}</TableCell>
                <TableCell className="text-slate-300">{endpoint.percentageOfTotal}%</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                      onClick={() => copyToClipboard(endpoint.endpoint, endpoint.endpoint)}
                    >
                      {copiedId === endpoint.endpoint ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 ml-1 text-green-500" />
                          تم النسخ
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 ml-1" />
                          نسخ
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20"
                      onClick={() => window.open(`https://honypot.runasp.net${endpoint.endpoint}`, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 ml-1" />
                      زيارة
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      
      {/* Info Card */}
      <Card className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Link2 className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-white mb-2">إحصائيات النقاط</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              هذه الإحصائيات تعرض جميع نقاط الوصول (Endpoints) في النظام وعدد الزيارات لكل نقطة. النقاط النشطة هي التي تم زيارتها من قبل المهاجمين، بينما النقاط غير النشطة لم يتم الوصول إليها بعد. هذا يساعدنا على فهم أنماط الهجمات وتحديد النقاط الأكثر استهدافاً.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
