const Divider = ({ children = 'OR' }) => {
  return (
    <div className="divider" role="separator">
      <span>{children}</span>
    </div>
  );
};

export default Divider;