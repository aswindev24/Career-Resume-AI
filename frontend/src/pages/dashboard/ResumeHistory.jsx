import { useEffect, useState } from 'react';
import { getResumes, deleteResume } from '../../api/resumeApi';
import Loader from '../../components/Loader/Loader';
import { Trash2, Eye, FileText, Plus } from 'lucide-react';

const ResumeHistory = ({ onViewResume, onCreateNew }) => {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchResumes = async () => {
        try {
            const { data } = await getResumes();
            setResumes(data);
        } catch (err) {
            setError('Failed to fetch resumes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResumes();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this resume?')) {
            try {
                await deleteResume(id);
                setResumes(resumes.filter(r => r._id !== id));
            } catch (err) {
                alert('Failed to delete resume');
            }
        }
    };

    // Handle view click
    const handleView = (resume) => {
        if (onViewResume) {
            onViewResume(resume._id, resume);
        } else {
            // Fallback if needed, though mostly used in dashboard now
            window.location.href = `/resume/${resume._id}`;
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="w-full h-full">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900">My Resume History</h2>
                {onCreateNew && (
                    <button
                        onClick={onCreateNew}
                        className="bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Upload New
                    </button>
                )}
            </div>

            {error && <p className="text-red-500 mb-4">{error}</p>}

            {resumes.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
                    <p className="text-gray-500 text-lg mb-4">No resumes found.</p>
                    {onCreateNew && (
                        <button onClick={onCreateNew} className="text-primary font-bold hover:underline">
                            Upload your first one!
                        </button>
                    )}
                </div>
            ) : (
                <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded On</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ATS Score</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {resumes.map((resume) => (
                                <tr key={resume._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <FileText className="h-5 w-5 text-gray-400 mr-3" />
                                            <div className="text-sm font-medium text-gray-900">{resume.fileName}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                            PDF
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(resume.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                                        <span className={resume.atsScore >= 70 ? 'text-green-600' : 'text-yellow-600'}>
                                            {resume.atsScore}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => handleView(resume)}
                                            className="text-indigo-600 hover:text-indigo-900 mr-4 inline-flex items-center transition-transform hover:scale-105"
                                        >
                                            <Eye className="w-4 h-4 mr-1" /> View
                                        </button>
                                        <button
                                            onClick={() => handleDelete(resume._id)}
                                            className="text-red-600 hover:text-red-900 inline-flex items-center transition-transform hover:scale-105"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" /> Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ResumeHistory;
