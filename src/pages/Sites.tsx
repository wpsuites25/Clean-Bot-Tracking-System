import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Copy, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Site } from '@/types';

export function Sites() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    domain: '',
  });

  useEffect(() => {
    loadSites();
  }, []);

  async function loadSites() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: tenant } = await supabase
        .from('tenants')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!tenant) return;

      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSites(data || []);
    } catch (error) {
      console.error('Error loading sites:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let { data: tenant } = await supabase
        .from('tenants')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!tenant) {
        const { data: newTenant, error: tenantError } = await supabase
          .from('tenants')
          .insert({
            user_id: user.id,
            email: user.email!,
            name: user.user_metadata?.full_name || user.email!,
          })
          .select()
          .single();

        if (tenantError) throw tenantError;
        tenant = newTenant;
      }

      const siteId = `site_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const { error } = await supabase
        .from('sites')
        .insert({
          tenant_id: tenant.id,
          site_id: siteId,
          domain: formData.domain,
          name: formData.name,
        });

      if (error) throw error;

      setFormData({ name: '', domain: '' });
      setDialogOpen(false);
      loadSites();
    } catch (error) {
      console.error('Error adding site:', error);
    }
  }

  async function handleDelete(siteId: string) {
    if (!confirm('Are you sure you want to delete this site? All tracking data will be permanently removed.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('sites')
        .delete()
        .eq('id', siteId);

      if (error) throw error;
      loadSites();
    } catch (error) {
      console.error('Error deleting site:', error);
    }
  }

  function getTrackingScript(siteId: string) {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const trackerCode = `(function(){var s='${siteId}',e='${supabaseUrl}/functions/v1/track',i=function(){var t=sessionStorage.getItem('_t_s'),n=sessionStorage.getItem('_t_st'),o=Date.now();if(t&&n&&o-parseInt(n)<18e5)return sessionStorage.setItem('_t_st',o.toString()),t;var r='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(t){var e=16*Math.random()|0;return('x'===t?e:3&e|8).toString(16)});return sessionStorage.setItem('_t_s',r),sessionStorage.setItem('_t_st',o.toString()),r}(),a=function(){var t=localStorage.getItem('_t_v');if(t)return t;var e='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(t){var e=16*Math.random()|0;return('x'===t?e:3&e|8).toString(16)});return localStorage.setItem('_t_v',e),e}(),r=Date.now(),n=0,o=function(t){var o=Object.assign({site_id:s,session_id:i,visitor_id:a,user_agent:navigator.userAgent,page_url:window.location.href,page_title:document.title,referrer:document.referrer||void 0},function(){var t=new URLSearchParams(window.location.search);return{utm_source:t.get('utm_source')||void 0,utm_medium:t.get('utm_medium')||void 0,utm_campaign:t.get('utm_campaign')||void 0,utm_term:t.get('utm_term')||void 0,utm_content:t.get('utm_content')||void 0}}(),t);if(navigator.sendBeacon){var r=new Blob([JSON.stringify(o)],{type:'application/json'});navigator.sendBeacon(e,r)}else fetch(e,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:!0}).catch(function(){})};o({type:'pageview'}),window.addEventListener('scroll',function(){var t=window.pageYOffset||document.documentElement.scrollTop,e=Math.max(document.body.scrollHeight,document.body.offsetHeight,document.documentElement.clientHeight,document.documentElement.scrollHeight,document.documentElement.offsetHeight)-window.innerHeight,i=Math.round(t/e*100);i>n&&(n=Math.min(i,100))},{passive:!0}),document.addEventListener('click',function(t){if('A'===t.target.tagName||'BUTTON'===t.target.tagName){var e={event_type:'click',element_tag:t.target.tagName.toLowerCase(),element_id:t.target.id||void 0,element_class:t.target.className||void 0,element_text:(t.target.textContent||t.target.innerText||'').substring(0,200)};'A'===t.target.tagName?(e.event_name='link_click',e.metadata={href:t.target.href}):'BUTTON'===t.target.tagName&&(e.event_name='button_click'),o(Object.assign({type:'event'},e))}},!0),window.addEventListener('beforeunload',function(){o({type:'pageview',time_on_page:Math.floor((Date.now()-r)/1e3),scroll_depth:n}),o({type:'session_end'})})})();`;
    return `<script>${trackerCode}</script>`;
  }

  async function copyToClipboard(text: string, siteId: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(siteId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Sites</h1>
            <p className="text-neutral-500 mt-1">Manage your tracked websites</p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-neutral-600">Loading sites...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Sites</h1>
          <p className="text-neutral-500 mt-1">Manage your tracked websites</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Site
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add New Site</DialogTitle>
                <DialogDescription>
                  Add a website to start tracking bot activity and referrals.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Site Name</Label>
                  <Input
                    id="name"
                    placeholder="My Website"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Input
                    id="domain"
                    placeholder="example.com"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Site</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {sites.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Your Sites</CardTitle>
            <CardDescription>Add websites to start tracking bot activity and referrals</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-neutral-600">No sites added yet. Click "Add Site" to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your Sites</CardTitle>
            <CardDescription>Manage your tracked websites and get tracking scripts</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tracking Script</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sites.map((site) => (
                  <TableRow key={site.id}>
                    <TableCell className="font-medium">{site.name}</TableCell>
                    <TableCell>{site.domain}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        site.is_active
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                      }`}>
                        {site.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(getTrackingScript(site.site_id), site.id)}
                      >
                        {copiedId === site.id ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy Script
                          </>
                        )}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(site.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
