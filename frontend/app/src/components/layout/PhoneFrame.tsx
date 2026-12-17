import React from 'react';

interface PhoneFrameProps {
  children: React.ReactNode;
  label?: string;
  currentTime?: string;
  showStatus?: boolean;
  className?: string;
  style?: React.CSSProperties;
  customBottom?: React.ReactNode;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  label,
  currentTime = '9:41',
  showStatus = true,
  className = '',
  style,
  customBottom,
}) => {
  return (
    <div className={`showcase-col ${className}`} style={style}>
      {label && <span className="showcase-label">{label}</span>}
      <div className="phone-shell">
        <div className="notch">
          <div className="notch-camera"></div>
        </div>
        <div className="phone-screen">
          {showStatus && (
            <div className="status-bar">
              <span>{currentTime}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                <span>●●●</span>
                <span>📶</span>
                <span>🔋</span>
              </div>
            </div>
          )}
          <div className="screen-content">{children}</div>
          {customBottom}
        </div>
      </div>
    </div>
  );
};
