import { toast } from 'react-toastify';

// Show toast notification
export const showToast = (message, type = 'info') => {
  const options = {
    position: 'top-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  };

  switch (type) {
    case 'success':
      toast.success(message, options);
      break;
    case 'error':
      toast.error(message, options);
      break;
    case 'warning':
      toast.warning(message, options);
      break;
    case 'info':
    default:
      toast.info(message, options);
      break;
  }
};

// Parse contract error messages
export const handleError = (error) => {
  console.error('Contract error:', error);
  
  let errorMessage = 'Transaction failed';
  
  if (error?.message) {
    const msg = error.message.toLowerCase();
    
    // User rejected
    if (msg.includes('user rejected') || msg.includes('user denied')) {
      errorMessage = 'Transaction rejected by user';
    }
    // Insufficient funds
    else if (msg.includes('insufficient funds')) {
      errorMessage = 'Insufficient funds for transaction';
    }
    // Insufficient allowance
    else if (msg.includes('insufficient allowance')) {
      errorMessage = 'Insufficient token allowance. Please approve tokens first';
    }
    // Already joined
    else if (msg.includes('already joined') || msg.includes('already registered')) {
      errorMessage = 'You have already joined';
    }
    // Invalid referrer
    else if (msg.includes('invalid referrer')) {
      errorMessage = 'Invalid referrer address';
    }
    // Minimum investment
    else if (msg.includes('minimum')) {
      errorMessage = 'Amount is below minimum investment';
    }
    // Not unlocked yet
    else if (msg.includes('locked') || msg.includes('time')) {
      errorMessage = 'Stake is still locked';
    }
    // No rewards
    else if (msg.includes('no reward') || msg.includes('nothing to claim')) {
      errorMessage = 'No rewards available to claim';
    }
    // Generic contract error
    else if (msg.includes('execution reverted')) {
      const reason = error.message.match(/reason="([^"]+)"/);
      if (reason && reason[1]) {
        errorMessage = reason[1];
      } else {
        errorMessage = 'Transaction reverted';
      }
    }
  }
  
  showToast(errorMessage, 'error');
  return errorMessage;
};

// Format large numbers with K, M, B suffix
export const formatLargeNumber = (num) => {
  if (!num) return '0';
  const number = parseFloat(num);
  
  if (number >= 1e9) {
    return (number / 1e9).toFixed(2) + 'B';
  } else if (number >= 1e6) {
    return (number / 1e6).toFixed(2) + 'M';
  } else if (number >= 1e3) {
    return (number / 1e3).toFixed(2) + 'K';
  }
  return number.toFixed(2);
};

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!', 'success');
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    showToast('Failed to copy', 'error');
    return false;
  }
};

// Delay function
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Check if mobile device
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

