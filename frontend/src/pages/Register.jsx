import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, GraduationCap, Building, Mail, Lock, Phone, AlertCircle, User, Hash, BookOpen, ChevronDown, ArrowRight } from 'lucide-react';

export default function Register() {
  const [role, setRole] = useState('STUDENT');
  const [formData, setFormData] = useState({
    firstName:'', lastName:'', email:'', phoneNumber:'', password:'', confirmPassword:'',
    studentIdNumber:'', course:'BSIT', yearLevel:1, gender:'', emergencyContact:'',
    businessPermitNo:'', officeAddress:'',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const handle = e => { const {name,value} = e.target; setFormData(p=>({...p,[name]:value})); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!formData.firstName||!formData.lastName||!formData.email||!formData.password) { setError('Please fill in all mandatory account fields.'); return; }
    if (formData.password.length<6) { setError('Password must be at least 6 characters in length.'); return; }
    if (formData.password!==formData.confirmPassword) { setError('Passwords do not match.'); return; }
    if (role==='STUDENT'&&!formData.studentIdNumber) { setError('Student ID Number is required for enrollment validation.'); return; }
    if (role==='LANDLORD'&&!formData.officeAddress) { setError('Boarding house physical address is required.'); return; }
    setLoading(true);
    try {
      const payload = { role, firstName:formData.firstName, lastName:formData.lastName, email:formData.email, phoneNumber:formData.phoneNumber, password:formData.password,
        ...(role==='STUDENT' ? {studentIdNumber:formData.studentIdNumber,course:formData.course,yearLevel:parseInt(formData.yearLevel),gender:formData.gender,emergencyContact:formData.emergencyContact}
                             : {businessPermitNo:formData.businessPermitNo,officeAddress:formData.officeAddress}) };
      const d = await register(payload);
      navigate(d.role==='LANDLORD' ? '/landlord/dashboard' : '/student/dashboard');
    } catch (err) { setError(err.message||'Registration failed. Please check your data.'); }
    finally { setLoading(false); }
  };

  const isSt = role==='STUDENT';

  const Lbl = ({children}) => (
    <label style={{ display:'block',fontSize:12.5,fontWeight:700,color:'var(--ink-soft)',marginBottom:6 }}>
      {children}
    </label>
  );

  return (
    <div style={{ minHeight:'calc(100vh - 60px)', background:'var(--page)', display:'flex', alignItems:'center', justifyContent:'center', padding:'36px 16px' }}>
      <div style={{ width:'100%', maxWidth:580 }}>

        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ display:'inline-flex',width:50,height:50,borderRadius:14,alignItems:'center',justifyContent:'center',marginBottom:12,background:isSt?'var(--maroon-soft)':'var(--gold-soft)',border:`1px solid ${isSt?'#e3c3c8':'#ecd59a'}` }}>
            <UserPlus size={24} style={{ color:isSt?'var(--maroon)':'var(--gold-dark)' }} />
          </div>
          <h1 style={{ fontSize:26,fontWeight:900,color:'var(--ink)',letterSpacing:'-0.02em',marginBottom:6 }}>Create your account</h1>
          <p style={{ fontSize:13.5,color:'var(--text-muted)' }}>Join DormFinder to discover or list accredited housing near CIT-U</p>
        </div>

        <div className="card" style={{ padding:'32px 30px', background:'var(--white)' }}>

          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:26,padding:4,borderRadius:12,background:'var(--page)',border:'1px solid var(--line)' }}>
            <button
              type="button"
              onClick={()=>{setRole('STUDENT');setError('');}}
              style={{
                display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'10px 14px',borderRadius:9,
                fontSize:13,fontWeight:700,cursor:'pointer',transition:'all 0.15s ease',
                ...(isSt ? {background:'var(--maroon)',color:'#ffffff',border:'none',boxShadow:'0 2px 10px #e3c3c8'}
                         : {background:'transparent',color:'var(--text-faint)',border:'none'})
              }}
            >
              <GraduationCap size={16}/> College Student
            </button>
            <button
              type="button"
              onClick={()=>{setRole('LANDLORD');setError('');}}
              style={{
                display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'10px 14px',borderRadius:9,
                fontSize:13,fontWeight:700,cursor:'pointer',transition:'all 0.15s ease',
                ...(!isSt ? {background:'var(--gold-dark)',color:'#ffffff',border:'none',boxShadow:'0 2px 10px #ecd59a'}
                          : {background:'transparent',color:'var(--text-faint)',border:'none'})
              }}
            >
              <Building size={16}/> Boarding House Landlord
            </button>
          </div>

          {error && (
            <div style={{ marginBottom:20,display:'flex',alignItems:'flex-start',gap:10,padding:'12px 14px',borderRadius:10,background:'var(--danger-soft)',border:'1px solid #f3c4bf',color:'var(--danger)',fontSize:13 }}>
              <AlertCircle size={16} style={{ flexShrink:0,marginTop:1 }}/><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:14 }}>
              <div>
                <Lbl>First Name *</Lbl>
                <div style={{ position:'relative' }}>
                  <User size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="text" name="firstName" required value={formData.firstName} onChange={handle} placeholder="Juan" className="text-input text-input-icon" />
                </div>
              </div>
              <div>
                <Lbl>Last Name *</Lbl>
                <div style={{ position:'relative' }}>
                  <User size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="text" name="lastName" required value={formData.lastName} onChange={handle} placeholder="Dela Cruz" className="text-input text-input-icon" />
                </div>
              </div>
            </div>

            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:14 }}>
              <div>
                <Lbl>Email Address *</Lbl>
                <div style={{ position:'relative' }}>
                  <Mail size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="email" name="email" required value={formData.email} onChange={handle} placeholder="juan@cit.edu" className="text-input text-input-icon" />
                </div>
              </div>
              <div>
                <Lbl>Mobile Number</Lbl>
                <div style={{ position:'relative' }}>
                  <Phone size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handle} placeholder="+63 912 345 6789" className="text-input text-input-icon" />
                </div>
              </div>
            </div>

            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:20 }}>
              <div>
                <Lbl>Password * (min 6 chars)</Lbl>
                <div style={{ position:'relative' }}>
                  <Lock size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="password" name="password" required value={formData.password} onChange={handle} placeholder="••••••••" className="text-input text-input-icon" />
                </div>
              </div>
              <div>
                <Lbl>Confirm Password *</Lbl>
                <div style={{ position:'relative' }}>
                  <Lock size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  <input type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handle} placeholder="••••••••" className="text-input text-input-icon" />
                </div>
              </div>
            </div>

            <div style={{ margin:'22px 0 16px', display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ flex:1, height:1, background:'var(--line)' }} />
              <span style={{ fontSize:10.5, fontWeight:800, color:isSt?'var(--maroon)':'var(--gold-dark)' }}>
                {isSt ? 'CIT-U Student Enrollment Info' : 'Landlord Accreditation & Office'}
              </span>
              <div style={{ flex:1, height:1, background:'var(--line)' }} />
            </div>

            {isSt && (
              <div style={{ marginBottom:20 }}>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:12 }}>
                  <div>
                    <Lbl>Student ID *</Lbl>
                    <div style={{ position:'relative' }}>
                      <Hash size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                      <input type="text" name="studentIdNumber" required value={formData.studentIdNumber} onChange={handle} placeholder="23-0065-102" className="text-input text-input-icon" />
                    </div>
                  </div>
                  <div>
                    <Lbl>Academic Program</Lbl>
                    <div style={{ position:'relative' }}>
                      <BookOpen size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                      <select name="course" value={formData.course} onChange={handle} className="text-input text-input-icon" style={{ appearance:'none',cursor:'pointer' }}>
                        {['BSIT','BSCS','BSCE','BSME','BSN','BSBA'].map(c=><option key={c} value={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={13} style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                    </div>
                  </div>
                  <div>
                    <Lbl>Year Level</Lbl>
                    <div style={{ position:'relative' }}>
                      <select name="yearLevel" value={formData.yearLevel} onChange={handle} className="text-input" style={{ appearance:'none',cursor:'pointer' }}>
                        {[1,2,3,4].map(y=><option key={y} value={y}>{y}{y===1?'st':y===2?'nd':y===3?'rd':'th'} Year</option>)}
                      </select>
                      <ChevronDown size={13} style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                    </div>
                  </div>
                </div>
                <div style={{ marginBottom:14 }}>
                  <Lbl>Gender *</Lbl>
                  <div style={{ position:'relative' }}>
                    <select name="gender" required value={formData.gender} onChange={handle} className="text-input" style={{ appearance:'none',cursor:'pointer' }}>
                      <option value="">Choose your gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                    </select>
                    <ChevronDown size={13} style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                  </div>
                </div>
                <div>
                  <Lbl>Emergency Contact (Parent / Guardian)</Lbl>
                  <div style={{ position:'relative' }}>
                    <Phone size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-faint)',pointerEvents:'none' }}/>
                    <input type="text" name="emergencyContact" value={formData.emergencyContact} onChange={handle} placeholder="+63 919 555 6666" className="text-input text-input-icon" />
                  </div>
                </div>
              </div>
            )}

            {!isSt && (
              <div style={{ marginBottom:20 }}>
                <div style={{ marginBottom:14 }}>
                  <Lbl>Business Permit / Barangay Clearance No.</Lbl>
                  <input type="text" name="businessPermitNo" value={formData.businessPermitNo} onChange={handle} placeholder="e.g., BP-CEBU-2026-9041" className="text-input" />
                </div>
                <div>
                  <Lbl>Boarding House / Office Address *</Lbl>
                  <input type="text" name="officeAddress" required value={formData.officeAddress} onChange={handle} placeholder="e.g., 142 N. Bacalso Ave, Sambag 1, Cebu City" className="text-input" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={isSt ? 'btn-primary' : 'btn-gold'}
              style={{ width:'100%',padding:'12px 20px',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8,opacity:loading?0.6:1 }}
            >
              {loading ? 'Creating Account...' : <><span>Complete {isSt?'Student':'Landlord'} Registration</span><ArrowRight size={16}/></>}
            </button>
          </form>
        </div>

        <p style={{ textAlign:'center',marginTop:24,fontSize:13,color:'var(--text-faint)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--maroon)',fontWeight:700,textDecoration:'none' }}>Sign in here →</Link>
        </p>
      </div>
    </div>
  );
}
