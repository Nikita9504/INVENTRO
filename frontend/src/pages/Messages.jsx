import { useEffect,useState } from 'react';
import api from '../api';
import Message from '../components/Message';
export default function Messages(){
 const [messages,setMessages]=useState([]),[search,setSearch]=useState(''),[selected,setSelected]=useState(null),[notice,setNotice]=useState(''),[error,setError]=useState('');
 function load(value=''){api.get('/messages',{params:{search:value||undefined}}).then(({data})=>setMessages(data.messages)).catch(e=>setError(e.response?.data?.message||'Unable to load messages')); }
 useEffect(()=>load(),[]);
 function read(item){api.put(`/messages/${item.id}/read`).then(()=>{setSelected({...item,is_read:true});load(search)}).catch(e=>setError(e.response?.data?.message||'Unable to mark message read')); }
 function remove(item){if(!window.confirm('Delete this message?'))return;api.delete(`/messages/${item.id}`).then(()=>{setNotice('Message deleted');if(selected?.id===item.id)setSelected(null);load(search)}).catch(e=>setError(e.response?.data?.message||'Unable to delete message')); }
 return <>
 <h1>Messages</h1><Message text={notice}/><Message type="error" text={error}/>
 <div className="toolbar"><input placeholder="Search messages" value={search} onChange={e=>{setSearch(e.target.value);load(e.target.value)}}/></div>
 <div className="table-wrap"><table><thead><tr><th>Status</th><th>Date</th><th>Name</th><th>Email</th><th>Subject</th><th>Actions</th></tr></thead><tbody>
 {messages.map(item=><tr key={item.id} className={!item.is_read?'low-row':''}><td>{item.is_read?'Read':'Unread'}</td><td>{new Date(item.created_at).toLocaleString()}</td><td>{item.name}</td><td>{item.email}</td><td>{item.subject}</td><td className="actions"><button className="link-button" onClick={()=>read(item)}>View</button><button className="link-button danger" onClick={()=>remove(item)}>Delete</button></td></tr>)}
 </tbody></table></div>
 {selected&&<div className="modal-backdrop"><section className="modal"><h2>{selected.subject}</h2><p><strong>From:</strong> {selected.name} ({selected.email})</p><p>{selected.message}</p><div className="form-actions"><button className="button secondary" onClick={()=>setSelected(null)}>Close</button></div></section></div>}
 </>;
}
