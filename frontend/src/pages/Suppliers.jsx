import { useEffect,useState } from 'react';
import api from '../api';
import Message from '../components/Message';
const empty={name:'',company_name:'',contact_number:'',email:'',address:''};
export default function Suppliers(){
 const [suppliers,setSuppliers]=useState([]),[search,setSearch]=useState(''),[form,setForm]=useState(empty),[editing,setEditing]=useState(null),[message,setMessage]=useState(''),[error,setError]=useState('');
 function load(value=''){api.get('/suppliers',{params:{search:value||undefined}}).then(({data})=>setSuppliers(data.suppliers)).catch(e=>setError(e.response?.data?.message||'Unable to load suppliers'));}
 useEffect(()=>load(),[]);
 function submit(e){e.preventDefault();setMessage('');setError();const request=editing?api.put(`/suppliers/${editing}`,form):api.post('/suppliers',form);request.then(({data})=>{setMessage(data.message);setForm(empty);setEditing(null);load(search)}).catch(e=>setError(e.response?.data?.message||'Unable to save supplier'));}
 function remove(supplier){if(!window.confirm(`Delete ${supplier.name}?`))return;api.delete(`/suppliers/${supplier.id}`).then(({data})=>{setMessage(data.message);load(search)}).catch(e=>setError(e.response?.data?.message||'Unable to delete supplier'));}
 return <>
 <h1>Suppliers</h1><Message text={message}/><Message type="error" text={error}/>
 <section className="panel"><h2>{editing?'Edit Supplier':'Add Supplier'}</h2><form className="supplier-form" onSubmit={submit}>
  {[
   ['name','Supplier Name','text'],['company_name','Company Name','text'],['contact_number','Contact Number','text'],['email','Email','email'],['address','Address','text']
  ].map(([key,label,type])=> <label key={key}>{label}<input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} required={key==='name'}/></label>)}
  <div className="form-actions"><button className="button primary">{editing?'Update':'Add Supplier'}</button>{editing&&<button type="button" className="button secondary" onClick={()=>{setEditing(null);setForm(empty)}}>Cancel</button>}</div>
 </form></section>
 <div className="toolbar"><input placeholder="Search suppliers" value={search} onChange={e=>{setSearch(e.target.value);load(e.target.value)}}/></div>
 <div className="table-wrap"><table><thead><tr><th>ID</th><th>Supplier</th><th>Company</th><th>Contact</th><th>Email</th><th>Address</th><th>Actions</th></tr></thead><tbody>
 {suppliers.map(s=><tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td>{s.company_name||'-'}</td><td>{s.contact_number||'-'}</td><td>{s.email||'-'}</td><td>{s.address||'-'}</td><td className="actions"><button className="link-button" onClick={()=>{setEditing(s.id);setForm({name:s.name,company_name:s.company_name||'',contact_number:s.contact_number||'',email:s.email||'',address:s.address||''})}}>Edit</button><button className="link-button danger" onClick={()=>remove(s)}>Delete</button></td></tr>)}
 </tbody></table></div>
 </>;
}
