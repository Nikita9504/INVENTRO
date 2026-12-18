import { useEffect, useState } from 'react';
import api from '../api';
import Message from '../components/Message';

export default function Categories() {
  const [categories,setCategories]=useState([]); const [name,setName]=useState('');
  const [editing,setEditing]=useState(null); const [message,setMessage]=useState(''); const [error,setError]=useState('');
  function load(){api.get('/categories').then(({data})=>setCategories(data.categories)).catch(e=>setError(e.response?.data?.message||'Unable to load categories'));}
  useEffect(load,[ ]);
  function submit(e){e.preventDefault(); setMessage('');setError('');
    const request=editing ? api.put(`/categories/${editing.id}`, { name }) : api.post('/categories', { name });
    request.then(({data})=>{setMessage(data.message);setName('');setEditing(null);load();}).catch(e=>setError(e.response?.data?.message||'Unable to save category'));
  }
  function remove(category){if(!window.confirm(`Delete ${category.name}?`))return;api.delete(`/categories/${category.id}`).then(({data})=>{setMessage(data.message);load();}).catch(e=>setError(e.response?.data?.message||'Unable to delete category')); }
  return <>
    <h1>Categories</h1><Message text={message}/><Message type="error" text={error}/>
    <section className="panel"><h2>{editing?'Edit Category':'Add Category'}</h2><form className="inline-form" onSubmit={submit}>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="Category name" required/>
      <button className="button primary">{editing?'Update':'Add'}</button>
      {editing&&<button type="button" className="button secondary" onClick={()=>{setEditing(null);setName('')}}>Cancel</button>}
    </form></section>
    <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Actions</th></tr></thead><tbody>
      {categories.map(category=><tr key={category.id}><td>{category.id}</td><td>{category.name}</td><td className="actions"><button className="link-button" onClick={()=>{setEditing(category);setName(category.name)}}>Edit</button><button className="link-button danger" onClick={()=>remove(category)}>Delete</button></td></tr>)}
    </tbody></table></div>
  </>;
}
