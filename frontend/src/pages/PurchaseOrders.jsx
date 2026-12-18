import { useEffect,useState } from 'react';
import api from '../api';
import Message from '../components/Message';
export default function PurchaseOrders(){
 const [orders,setOrders]=useState([]),[suppliers,setSuppliers]=useState([]),[products,setProducts]=useState([]),[supplier,setSupplier]=useState('');
 const [items,setItems]=useState([{product_id:'',quantity:1}]),[selected,setSelected]=useState(null),[message,setMessage]=useState(''),[error,setError]=useState('');
 function load(){Promise.all([api.get('/purchase-orders'),api.get('/suppliers'),api.get('/products')]).then(([o,s,p])=>{setOrders(o.data.orders);setSuppliers(s.data.suppliers);setProducts(p.data.products)}).catch(e=>setError(e.response?.data?.message||'Unable to load purchase orders'));}
 useEffect(load,[ ]);
 function create(e){e.preventDefault();setMessage('');setError('');api.post('/purchase-orders',{supplier_id:supplier,items}).then(({data})=>{setMessage(data.message);setSupplier('');setItems([{product_id:'',quantity:1}]);load()}).catch(e=>setError(e.response?.data?.message||'Unable to create purchase order')); }
 async function view(id){try{const {data}=await api.get(`/purchase-orders/${id}`);setSelected(data)}catch(e){setError(e.response?.data?.message||'Unable to load order details')}}
 function updateStatus(status){api.put(`/purchase-orders/${selected.order.id}/status`,{status}).then(({data})=>{setMessage(data.message);view(selected.order.id);load()}).catch(e=>setError(e.response?.data?.message||'Unable to update status'));}
 const total=items.reduce((sum,item)=>{const p=products.find(x=>String(x.id)===String(item.product_id));return sum+(p?Number(p.purchase_price)*Number(item.quantity||0):0)},0);
 return <>
 <h1>Purchase Orders</h1><Message text={message}/><Message type="error" text={error}/>
 <section className="panel"><h2>Create Purchase Order</h2><form onSubmit={create}>
  <label>Supplier<select value={supplier} onChange={e=>setSupplier(e.target.value)} required><option value="">Select supplier</option>{suppliers.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
  {items.map((item,index)=><div className="order-item" key={index}>
   <select value={item.product_id} onChange={e=>setItems(items.map((x,i)=>i===index?{...x,product_id:e.target.value}:x))} required><option value="">Select product</option>{products.map(p=><option value={p.id} key={p.id}>{p.name} - {Number(p.purchase_price).toFixed(2)}</option>)}</select>
   <input type="number" min="1" value={item.quantity} onChange={e=>setItems(items.map((x,i)=>i===index?{...x,quantity:e.target.value}:x))} required/>
   <button type="button" className="link-button danger" onClick={()=>setItems(items.filter((_,i)=>i!==index))}>Remove</button>
  </div>)}
  <div className="form-actions"><button type="button" className="button secondary" onClick={()=>setItems([...items,{product_id:'',quantity:1}])}>Add Product</button><strong>Grand Total: {total.toFixed(2)}</strong><button className="button primary">Save Purchase Order</button></div>
 </form></section>
 <div className="table-wrap"><table><thead><tr><th>ID</th><th>Date</th><th>Supplier</th><th>Status</th><th>Grand Total</th><th>Actions</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.id}</td><td>{new Date(o.order_date).toLocaleDateString()}</td><td>{o.supplier_name}</td><td>{o.status}</td><td>{Number(o.grand_total).toFixed(2)}</td><td><button className="link-button" onClick={()=>view(o.id)}>View</button></td></tr>)}</tbody></table></div>
 {selected&&<div className="modal-backdrop"><section className="modal wide-modal"><h2>Purchase Order #{selected.order.id}</h2><p><strong>Supplier:</strong> {selected.order.supplier_name}</p><p><strong>Status:</strong> {selected.order.status}</p><div className="table-wrap"><table><thead><tr><th>Product</th><th>Quantity</th><th>Purchase Price</th><th>Subtotal</th></tr></thead><tbody>{selected.items.map(i=><tr key={i.id}><td>{i.product_name}</td><td>{i.quantity}</td><td>{Number(i.purchase_price).toFixed(2)}</td><td>{Number(i.subtotal).toFixed(2)}</td></tr>)}</tbody></table></div><label>Update Status<select value={selected.order.status} onChange={e=>updateStatus(e.target.value)}><option>Pending</option><option>Ordered</option><option>Received</option><option>Cancelled</option></select></label><div className="form-actions"><button className="button secondary" onClick={()=>setSelected(null)}>Close</button></div></section></div>}
 </>;
}
