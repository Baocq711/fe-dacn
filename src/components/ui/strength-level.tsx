'use client';

interface StrengthLevelProps {
  password: string;
  className?: string;
}

const calculateStrength = (
  password: string,
): { level: string; stages: string[] } => {
  if (!password) {
    return {
      level: '',
      stages: ['bg-gray-300', 'bg-gray-300', 'bg-gray-300', 'bg-gray-300'],
    };
  }

  let strength = 0;

  // Length check
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;

  // Contains lowercase and uppercase
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;

  // Contains numbers
  if (/\d/.test(password)) strength++;

  // Contains special characters
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

  if (strength <= 2) {
    return {
      level: 'Weak',
      stages: ['bg-red-500', 'bg-gray-300', 'bg-gray-300', 'bg-gray-300'],
    };
  } else if (strength <= 3) {
    return {
      level: 'Medium',
      stages: ['bg-yellow-500', 'bg-yellow-500', 'bg-gray-300', 'bg-gray-300'],
    };
  } else if (strength <= 4) {
    return {
      level: 'Good',
      stages: ['bg-green-500', 'bg-green-500', 'bg-green-500', 'bg-gray-300'],
    };
  } else {
    return {
      level: 'Excellent',
      stages: ['bg-green-500', 'bg-green-500', 'bg-green-500', 'bg-green-500'],
    };
  }
};

const StrengthLevel = ({ password, className = '' }: StrengthLevelProps) => {
  const { level, stages } = calculateStrength(password);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className='flex gap-2'>
        {stages.map((bgColor, index) => (
          <div
            key={index}
            className={`h-2 flex-1 rounded-full transition-colors duration-300 ${bgColor}`}
          />
        ))}
      </div>
      {level && (
        <p className='text-sm'>
          Password strength:{' '}
          <span
            className={`font-medium ${
              level === 'Weak'
                ? 'text-red-500'
                : level === 'Medium'
                  ? 'text-yellow-500'
                  : level === 'Good'
                    ? 'text-green-500'
                    : 'text-green-600'
            }`}
          >
            {level}
          </span>
        </p>
      )}
    </div>
  );
};

export default StrengthLevel;
