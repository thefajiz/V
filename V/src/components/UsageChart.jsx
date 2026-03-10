import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import Card from './Card';
import useThemeStore from '../stores/useThemeStore'; // To adapt chart colors to theme

const UsageChart = ({ data, type = 'line', title, xKey, yKey, yKey2 = null }) => {
  const isDarkMode = useThemeStore((state) => state.isDarkMode);

  // Define colors based on theme
  const primaryColor = '#123524'; // Phthalo Green
  const secondaryColor = '#8884d8'; // Example secondary color for second line/bar
  const gridColor = isDarkMode ? '#4B5563' : '#D1D5DB'; // Gray-600 / Gray-300
  const textColor = isDarkMode ? '#E5E7EB' : '#374151'; // Gray-200 / Gray-700

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey={xKey} stroke={textColor} tick={{ fontSize: 12 }} />
            <YAxis stroke={textColor} tick={{ fontSize: 12 }} />
            <Tooltip 
                contentStyle={{ 
                    backgroundColor: isDarkMode ? '#374151' : '#ffffff', // Gray-700 / White
                    borderColor: gridColor 
                }}
                itemStyle={{ color: textColor }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }}/>
            <Bar dataKey={yKey} fill={primaryColor} name={yKey.charAt(0).toUpperCase() + yKey.slice(1)} />
            {yKey2 && <Bar dataKey={yKey2} fill={secondaryColor} name={yKey2.charAt(0).toUpperCase() + yKey2.slice(1)} />}
          </BarChart>
        );
      case 'line':
      default:
        return (
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey={xKey} stroke={textColor} tick={{ fontSize: 12 }} />
            <YAxis stroke={textColor} tick={{ fontSize: 12 }} />
            <Tooltip 
                contentStyle={{ 
                    backgroundColor: isDarkMode ? '#374151' : '#ffffff', 
                    borderColor: gridColor 
                }}
                itemStyle={{ color: textColor }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }}/>
            <Line type="monotone" dataKey={yKey} stroke={primaryColor} name={yKey.charAt(0).toUpperCase() + yKey.slice(1)} activeDot={{ r: 6 }} />
            {yKey2 && <Line type="monotone" dataKey={yKey2} name={yKey2.charAt(0).toUpperCase() + yKey2.slice(1)} stroke={secondaryColor} />}
          </LineChart>
        );
    }
  };

  return (
    <Card className="mb-6">
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        {renderChart()}
      </ResponsiveContainer>
    </Card>
  );
};

export default UsageChart; 