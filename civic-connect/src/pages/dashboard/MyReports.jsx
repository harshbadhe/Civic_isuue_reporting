import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, AlertTriangle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ReportCard from '../../components/dashboard/ReportCard';
import Button from '../../components/common/Button';

const MyReports = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = { Authorization: `Bearer ${token}` };

                const [civicRes, illegalRes] = await Promise.allSettled([
                    fetch('http://localhost:5000/api/issues/my', { headers }).then(r => r.json()),
                    fetch('http://localhost:5000/api/illegal/my', { headers }).then(r => r.json()),
                ]);

                const civicIssues = civicRes.status === 'fulfilled' ? civicRes.value.map(i => ({ ...i, _type: 'civic' })) : [];
                const illegalReports = illegalRes.status === 'fulfilled' ? illegalRes.value.map(i => ({ ...i, _type: 'illegal' })) : [];

                const all = [...civicIssues, ...illegalReports].sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );
                setReports(all);
            } catch {}
            finally { setIsLoading(false); }
        };
        fetchIssues();
    }, []);

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                   <button
                     onClick={() => navigate(-1)}
                     className="flex items-center gap-2 text-primary hover:text-secondary font-medium mb-4 transition-colors"
                   >
                     <ArrowLeft className="w-4 h-4" />
                     Back to Dashboard
                   </button>
                    <h1 className="text-2xl font-bold text-neutral-900">My Reports</h1>
                    <p className="text-neutral-500 mt-1 text-sm">View and track all your submitted issues and activities.</p>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 size={28} className="animate-spin text-secondary" />
                    </div>
                ) : reports.length === 0 ? (
                    <div className="text-center py-20 text-neutral-400">
                        <FileText size={48} className="mx-auto mb-4 opacity-40" />
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">No Reports Found</h3>
                        <p className="max-w-xs mx-auto mb-6 text-sm">You haven't submitted any civic issues or illegal activities yet.</p>
                        <Link to="/report-civic-issue">
                            <Button variant="primary">Report an Issue</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reports.map((report, index) => (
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
                            }} delay={index * 0.1} />
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default MyReports;
