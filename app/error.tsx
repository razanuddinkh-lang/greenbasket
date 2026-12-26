"use client";
import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error(error)},[error]);return <div className="container standard-page not-found"><div className="error-icon"><AlertTriangle size={34}/></div><h1>Something went <em>a little sideways.</em></h1><p>We couldn’t load this part of GreenBasket. Please try again.</p><div><button className="btn btn-primary" onClick={reset}><RefreshCw size={17}/> Try again</button><Link href="/" className="btn btn-soft">Back to home</Link></div></div>}
