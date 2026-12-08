const reply = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control':'no-store'}});
export async function teleportQuote(request, env) {
  if (request.method !== 'POST') return reply({},405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({},403);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply({},413);
    const {country, city, postcode, region, address, name, email, phone, parcel, subtotal} = JSON.parse(raw);
    if (!(country === 'SG' || country === 'HK' || country === 'MY') ||
        ![city,address,name,email,phone].every(x => typeof x === 'string' && x.trim()) ||
        !/^\+[1-9]\d{6,14}$/.test(phone) ||
        (country !== 'HK' && !(country === 'SG' ? /^\d{6}$/ : /^\d{5}$/).test(postcode)) ||
        ![parcel?.kg,parcel?.l,parcel?.w,parcel?.h,subtotal].every(x => Number.isFinite(x) && x > 0)) return reply({},422);
    if (!env.TELEPORT_CLIENT_ID || !env.TELEPORT_CLIENT_SECRET || !env.TELEPORT_CUSTOMER_CODE || !env.TELEPORT_ORIGIN_JSON) return reply({},503);
    const origin = JSON.parse(env.TELEPORT_ORIGIN_JSON);
    const destination = {country_code:country, postal_code:postcode, locode_name:city, subdivision_name:region || city, address_line:address, name,email,phone};
    const uat = env.TELEPORT_ENV === 'uat';
    const token = await fetch('https://' + (uat?'uat':'www') + '.teleport.asia/auth/realms/ONE-Teleport/protocol/openid-connect/token', {
      method:'POST', body:new URLSearchParams({grant_type:'client_credentials',client_id:env.TELEPORT_CLIENT_ID,client_secret:env.TELEPORT_CLIENT_SECRET}), signal:AbortSignal.timeout(10000)
    });
    if (!token.ok) return reply({},503);
    const {access_token} = await token.json();
    if (!access_token) return reply({},503);
    const id = () => crypto.randomUUID().replaceAll('-','').toUpperCase();
    const pickup = new Date(Date.now()+86400000);
    pickup.setUTCHours(2,0,0,0);
    const body = {request_id:id(), business_type:'P2P', service_type:'NXD', customer_code:env.TELEPORT_CUSTOMER_CODE,
      origin,destination,return_address:origin, expected_pickup_date_time_in_utc:pickup.toISOString(),
      parcels:[{customer_parcel_tracking_number:id(),shipper:origin,consignee:destination,return_address:origin,
        parcel_quantity:1,parcel_weight_in_kg:parcel.kg,parcel_length_in_cm:parcel.l,parcel_width_in_cm:parcel.w,parcel_height_in_cm:parcel.h,
        parcel_declaration_overall_currency:'THB',parcel_declaration_overall_value:subtotal,
        parcel_items:[{description:'Fashion accessories',customer_parcel_item_tracking_number:id(),parcel_item_quantity:1,currency:'THB',value:subtotal,
          weight_in_kg:parcel.kg,length_in_cm:parcel.l,width_in_cm:parcel.w,height_in_cm:parcel.h,is_dangerous_good:false,is_prohibited_item:false}]}]};
    const result = await fetch('https://'+(uat?'uat-global-api':'global-api')+'.teleport.asia/api/v2/get-rates',{
      method:'POST',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)
    });
    if (!result.ok) return reply({},503);
    const {rates} = await result.json();
    const rate = rates?.find(r => r.serviceCode === 'TNX' && r.currency === 'THB' && Number(r.totalPrice)>0 && Number.isFinite(Number(r.totalPrice)));
    return rate ? reply({fee:Math.max(250,Number(rate.totalPrice)),currency:'THB'}) : reply({},422);
  } catch { return reply({},503); }
}
