// Simple notification component using browser alerts (extend to service workers for push)
const Notification = ({ message }) => {
  alert(message);
  return null;
};

export default Notification;