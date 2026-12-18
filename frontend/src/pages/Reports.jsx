import api from '../api';
const reports=[
 ['inventory','Inventory Valuation Report'],['low-stock','Low Stock Report'],['out-of-stock','Out of Stock Report'],
 ['purchase-history','Purchase History Report'],['stock-in','Stock In Report'],['stock-out','Stock Out Report'],
 ['suppliers','Supplier Report'],['purchase-orders','Purchase Order Report']
];
export default function Reports(){
 async function download(type,name){const response=await api.get(`/reports/${type}/csv`,{responseType:'blob'});const url=URL.createObjectURL(response.data);const link=document.createElement('a');link.href=url;link.download=`${name}.csv`;document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);}
 return <><h1>Reports</h1><div className="report-grid">{reports.map(([type,name])=><section className="panel report-card" key={type}><h2>{name}</h2><button className="button primary" onClick={()=>download(type,type)}>Download CSV</button></section>)}</div></>;
}
