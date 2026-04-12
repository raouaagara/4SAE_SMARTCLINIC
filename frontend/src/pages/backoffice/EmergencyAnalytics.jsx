import React, { useEffect, useState, useMemo } from 'react';
import { getEmergencies, getArchivedEmergencies } from '../../services/emergencyService';
import { 
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import StatsCard from '../../components/StatsCard';
import { FaHeartbeat, FaClock, FaClipboardList, FaCheckCircle } from 'react-icons/fa';

const EmergencyAnalytics = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [timeRange, setTimeRange] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const active = await getEmergencies();
        const archived = await getArchivedEmergencies();
        setData([...active, ...archived]);
      } catch (err) {
        console.error("Failed to load analytics data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    let filtered = [...data];
    const now = new Date();

    if (timeRange !== 'all') {
      const days = parseInt(timeRange);
      const limitDate = new Date(now.setDate(now.getDate() - days));
      filtered = filtered.filter(item => new Date(item.date) >= limitDate);
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }

    if (severityFilter !== 'all') {
      filtered = filtered.filter(item => item.severity === severityFilter);
    }

    return filtered;
  }, [data, timeRange, statusFilter, severityFilter]);

  // Analytics Calculations
  const totalEmergencies = filteredData.length;
  const treated = filteredData.filter(item => item.status === 'TREATED').length;
  const responseRate = totalEmergencies === 0 ? 0 : Math.round((treated / totalEmergencies) * 100);
  const avgHandlingTime = "1h 45m"; // Mocked for demonstration since real logic requires timestamps tracking

  // Chart Data Preparation
  const severityDistribution = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    filteredData.forEach(item => {
      if(counts[item.severity] !== undefined) counts[item.severity]++;
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] })).filter(i => i.value > 0);
  }, [filteredData]);

  const severityColors = { Critical: '#ef4444', High: '#f59e0b', Medium: '#3b82f6', Low: '#10b981' };

  const statusDistribution = useMemo(() => {
    const counts = { 'WAITING': 0, 'IN_PROGRESS': 0, 'TREATED': 0 };
    filteredData.forEach(item => {
      if(counts[item.status] !== undefined) counts[item.status]++;
    });
    return [
      { name: 'Waiting', value: counts['WAITING'] },
      { name: 'In Progress', value: counts['IN_PROGRESS'] },
      { name: 'Completed', value: counts['TREATED'] },
    ];
  }, [filteredData]);

  const timeSeriesData = useMemo(() => {
    const datesMap = {};
    filteredData.forEach(item => {
      const dateStr = new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if(!datesMap[dateStr]) datesMap[dateStr] = 0;
      datesMap[dateStr]++;
    });
    return Object.keys(datesMap).map(key => ({ date: key, count: datesMap[key] })).reverse();
  }, [filteredData]);

  if (loading) {
    return <div style={{display:'flex', justifyContent:'center', padding:'50px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>Emergency Analytics</h1>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>Time Range</label>
            <select className="form-select" value={timeRange} onChange={(e) => setTimeRange(e.target.value)} style={{ minWidth: '150px' }}>
              <option value="all">All Time</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>Status</label>
            <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ minWidth: '150px' }}>
              <option value="all">All Statuses</option>
              <option value="WAITING">Waiting</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="TREATED">Treated</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-light)', display: 'block', marginBottom: '4px' }}>Severity</label>
            <select className="form-select" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} style={{ minWidth: '150px' }}>
              <option value="all">All Severities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <StatsCard title="Total Emergencies" value={totalEmergencies} icon={<FaClipboardList />} color="var(--primary-blue)" />
        <StatsCard title="Treated Cases" value={treated} icon={<FaCheckCircle />} color="var(--success-color)" />
        <StatsCard title="Response Rate" value={`${responseRate}%`} icon={<FaHeartbeat />} color="var(--danger-color)" />
        <StatsCard title="Avg Handling Time" value={avgHandlingTime} icon={<FaClock />} color="var(--warning-color)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Emergencies Over Time</h2>
          <div style={{ height: '300px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Line type="monotone" dataKey="count" name="Incidents" stroke="var(--primary-blue)" strokeWidth={3} activeDot={{ r: 8 }} dot={{ r: 4, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Severity Distribution</h2>
          <div style={{ height: '300px', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {severityDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                <PieChart>
                  <Pie
                    data={severityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={severityColors[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ color: 'var(--text-light)' }}>No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Status Breakdown</h2>
        <div style={{ height: '300px', minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
            <BarChart data={statusDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
              <Bar dataKey="value" name="Cases" fill="var(--primary-blue)" radius={[6, 6, 0, 0]} barSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAnalytics;
