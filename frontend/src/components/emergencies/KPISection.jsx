import React from 'react';
import CountUp from 'react-countup';
import { FaHospital, FaExclamationTriangle, FaClock, FaCheckCircle } from 'react-icons/fa';

const KPISection = ({ stats }) => {
  const kpis = [
    {
      title: 'Total Emergencies',
      value: stats.total || 0,
      icon: <FaHospital className="text-blue-500" />,
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      textColor: 'text-blue-700'
    },
    {
      title: 'Critical Cases',
      value: stats.critical || 0,
      icon: <FaExclamationTriangle className="text-red-500" />,
      bg: 'bg-red-50',
      border: 'border-red-100',
      textColor: 'text-red-700',
      isAlert: stats.critical > 0
    },
    {
      title: 'Delayed Cases',
      value: stats.delayed || 0,
      icon: <FaClock className="text-amber-500" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      textColor: 'text-amber-700',
      isAlert: stats.delayed > 0
    },
    {
      title: 'Treated Today',
      value: stats.treated || 0,
      icon: <FaCheckCircle className="text-emerald-500" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      textColor: 'text-emerald-700'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {kpis.map((kpi, index) => (
        <div 
          key={index} 
          className={`group relative overflow-hidden bg-white p-6 rounded-2xl border ${kpi.border} shadow-sm shadow-indigo-500/5 transition-all duration-300 hover:shadow-indigo-500/10 hover:-translate-y-1`}
        >
          {/* subtle gradient background overlay */}
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${kpi.bg.replace('bg-', 'from-')}/40 to-white/0 pointer-events-none`}></div>
          
          {/* Subtle Background Icon Decoration */}
          <div className="absolute -right-2 -bottom-2 opacity-[0.03] text-8xl transform -rotate-12 pointer-events-none group-hover:scale-110 transition-transform duration-700">
            {kpi.icon}
          </div>

          <div className="flex items-center justify-between mb-5 relative z-10">
            <div className={`p-3 rounded-xl ${kpi.bg} shadow-sm`}>
              <div className="text-xl">
                {kpi.icon}
              </div>
            </div>
            {kpi.isAlert && (
              <span className="flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-3 w-3 rounded-full opacity-75 ${kpi.title === 'Critical Cases' ? 'bg-rose-400' : 'bg-amber-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${kpi.title === 'Critical Cases' ? 'bg-rose-500' : 'bg-amber-500'} shadow-[0_0_8px_rgba(244,63,94,0.5)]`}></span>
              </span>
            )}
          </div>

          <div className="relative z-10">
            <p className="text-sm font-semibold text-slate-500 mb-1 tracking-tight">{kpi.title}</p>
            <h3 className="text-3xl font-bold text-slate-900 tracking-tighter">
              <CountUp end={kpi.value} duration={1.5} />
            </h3>
          </div>
          
          <div className="mt-5 flex items-center text-xs font-medium relative z-10">
             <div className="h-1.5 w-full bg-slate-100/80 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${kpi.textColor.replace('text', 'bg')} opacity-80 shadow-[0_0_4px_rgba(0,0,0,0.05)] transition-all duration-1000 ease-out`} 
                  style={{ width: `${Math.min((kpi.value / (stats.total || 1)) * 100, 100)}%` }}
                ></div>
             </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KPISection;
