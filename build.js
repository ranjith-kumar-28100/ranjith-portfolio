// Writes public/index.html from content.json.
const fs=require('fs'),path=require('path'),build=require('./public/shell.js');
const c=JSON.parse(fs.readFileSync(path.join(__dirname,'content.json'),'utf8'));
fs.writeFileSync(path.join(__dirname,'public/index.html'),build(c));
// For search engines, and a real "not found" page: without one, Cloudflare Pages answers every wrong address with the home page.
const put=(f,s)=>fs.writeFileSync(path.join(__dirname,'public',f),s);
put('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${c.url}sitemap.xml\n`);
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${c.url}</loc></url><url><loc>${c.url}${c.resume}</loc></url></urlset>\n`);
put('404.html',`<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Page not found</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/site.css"></head><body><main class="wrap plain"><h1>Page not found</h1><p>There is nothing at this address.</p><p><a class="btn go" href="/">Go to the home page</a></p></main></body></html>\n`);
console.log('Built public/index.html');
