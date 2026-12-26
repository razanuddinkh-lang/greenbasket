import Link from "next/link";
import { Leaf, ArrowLeft, Search } from "lucide-react";
export default function NotFound(){return <div className="container standard-page not-found"><div className="not-found-number">404<span>OOPS!</span></div><h1>This page has <em>gone picking.</em></h1><p>Looks like the page you’re after isn’t in our basket. Let’s get you somewhere fresh.</p><div><Link href="/" className="btn btn-primary"><ArrowLeft size={17}/> Back home</Link><Link href="/shop" className="btn btn-soft"><Search size={17}/> Explore the shop</Link></div></div>}
