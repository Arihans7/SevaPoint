import { useEffect, useState } from 'react';
import { listStaff } from '../services/userService';

/** Staff members (staff + superadmins) and a name lookup. The list is read once and shared by every screen. */
export default function useStaff() {
  const [staff, setStaff] = useState([]);
  useEffect(() => {
    let active = true;
    listStaff().then(list => active && setStaff(list)).catch(() => {});
    return () => { active = false; };
  }, []);
  const nameOf = (id) => {
    if (!id) return '';
    const person = staff.find(user => user.id === id);
    return person ? person.fullName || person.email : 'Former staff member';
  };
  return { staff: staff.filter(user => user.status !== 'suspended'), nameOf };
}
