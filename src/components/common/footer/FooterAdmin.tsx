const FooterAdmin = () => {
  return (
    <footer className='mt-4 border-t bg-gray-50 py-4 text-black'>
      <div className='container mx-auto flex items-center justify-between px-1'>
        <span>
          &copy; {new Date().getFullYear()} Admin Panel. All rights reserved.
        </span>
      </div>
    </footer>
  );
};

export default FooterAdmin;
