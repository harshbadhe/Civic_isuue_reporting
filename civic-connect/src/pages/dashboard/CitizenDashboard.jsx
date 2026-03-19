import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Activity, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ReportCard from '../../components/dashboard/ReportCard';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const CitizenDashboard = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = { Authorization: `Bearer ${token}` };

                // Fetch civic issues and illegal reports in parallel
                const [civicRes, illegalRes] = await Promise.allSettled([
                    fetch('http://localhost:5000/api/issues/my', { headers }).then(r => r.json()),
                    fetch('http://localhost:5000/api/illegal/my', { headers }).then(r => r.json()),
                ]);

                const civicIssues = civicRes.status === 'fulfilled' ? civicRes.value.map(i => ({ ...i, _type: 'civic' })) : [];
                const illegalReports = illegalRes.status === 'fulfilled' ? illegalRes.value.map(i => ({ ...i, _type: 'illegal' })) : [];

                // Merge and sort by newest first
                const all = [...civicIssues, ...illegalReports].sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );
                setReports(all);
            } catch {}
            finally { setIsLoading(false); }
        };
        fetchIssues();
    }, []);

    const stats = [
        { label: 'Total Reports', value: reports.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100/50' },
        { label: 'In Progress', value: reports.filter(r => r.status === 'IN_PROGRESS').length, icon: Activity, color: 'text-orange-500', bg: 'bg-orange-100/50' },
        { label: 'Resolved', value: reports.filter(r => r.status === 'APPROVED').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100/50' },
        { label: 'Pending', value: reports.filter(r => r.status === 'SUBMITTED').length, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-100/50' },
    ];
    
    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Citizen Dashboard</h1>
                        <p className="text-neutral-500 mt-1">Welcome back, {user?.name?.split(' ')[0] || 'Citizen'}! Here is an overview of your civic activity.</p>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-3">
                        <Link to="/report-civic-issue">
                            <Button variant="primary" className="py-2.5 px-5 shadow-lg shadow-secondary/20 hover:shadow-secondary/30 transition-shadow">
                                <Plus size={18} />
                                New Report
                            </Button>
                        </Link>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    {stats.map((stat, index) => (
                        <motion.div 
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                        >
                            <div className={`absolute -right-6 -top-6 w-24 h-24 ${stat.bg} rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none`}></div>
                            <div className="relative z-10 flex items-center justify-between mb-4">
                                <div className={`p-2.5 rounded-xl ${stat.bg} border border-white/40 shadow-sm`}>
                                    <stat.icon size={22} className={stat.color} />
                                </div>
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-3xl font-bold text-neutral-900 mb-1">{stat.value}</h3>
                                <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Recent Reports Section */}
                <div className="pt-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-neutral-900">Recent Reports</h2>
                        <Link to="/dashboard/reports" className="text-sm text-secondary font-semibold hover:text-primary transition-colors hover:underline">
                            View All →
                        </Link>
                    </div>
                    
                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="text-center py-10 text-neutral-400">Loading your reports...</div>
                        ) : (
                            reports.map((report, index) => (
                                <ReportCard key={report._id} report={{
                                    id: report._id,
                                    title: report.title,
                                    type: report.issueType || report.category,
                                    date: new Date(report.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                                    location: report.location,
                                    description: report.description,
                                    statusIndex: report._type === 'illegal'
                                        ? ['SUBMITTED','IN_PROGRESS','RESOLVED'].indexOf(report.status)
                                        : ['SUBMITTED','IN_PROGRESS','PENDING_FUNDS','PENDING_APPROVAL','APPROVED'].indexOf(report.status),
                                    totalSteps: report._type === 'illegal' ? 3 : 5,
                                    lastUpdated: new Date(report.updatedAt).toLocaleDateString(),
                                    reportType: report._type,
                                }} delay={index * 0.15 + 0.3} />
                            ))
                        )}
                    </div>
                </div>
                
                {reports.length === 0 && !isLoading && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="bg-white border border-neutral-200 border-dashed rounded-3xl p-12 text-center"
                    >
                        <div className="w-20 h-20 bg-blue-50 text-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                            <FileText size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">No Reports Yet</h3>
                        <p className="text-neutral-500 max-w-sm mx-auto mb-8">You haven't submitted any civic issues yet. Help improve your community by reporting problems around you.</p>
                        <Link to="/report-civic-issue">
                            <Button variant="outline">Create a Report</Button>
                        </Link>
                    </motion.div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default CitizenDashboard;
