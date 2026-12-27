export default function Terms(){
 const sections = [["Kullanım koşulları","Wanted.pi bağımsız bir hizmet ve ilan platformudur. Pi Network’ün resmî hizmeti değildir. İlan ve talepler diğer üyelere görünür. Adres, telefon veya kişisel belge eklemeyin. Teklif seçimi görüşme başlatır. İlk 5 ilan ve ilk 5 hizmet teklifi ayrı ayrı ücretsizdir. Tahsilat açıldığında her ek ilan veya hizmet teklifi hakkı 0,1 Pi olacaktır. Tahsilat kapalıyken ek hak alınamaz.","Bu sürümde satış, kiralama, hizmet veya takas anlaşması kurulmaz. Wanted.pi adına kapora isteyen kişilere para göndermeyin. Platform ürün sahipliğini, hizmet kalitesini veya teslimatı garanti etmez.","Başkalarının kimliğini kullanmayın, yetkisiz erişim girişiminde bulunmayın ve yanıltıcı içerik paylaşmayın. Şüpheli bir durumla karşılaşırsanız sayfa adresini ve olayın kısa açıklamasını aşağıdaki adrese gönderin."],["Terms of use","Wanted.pi is an independent marketplace for services and listings. It is not an official Pi Network service. Members can see listings and requests. Omit personal details. Selecting a quote opens a conversation. The first five listings and first five service quotes are free, counted separately. Each additional credit will cost 0.1 Pi when payments are enabled. Purchases are unavailable while payments are disabled.","No sale, rental, service agreement or exchange can be concluded here. Do not pay deposits requested on behalf of Wanted.pi. We do not guarantee ownership, quality or delivery.","Do not impersonate others, attempt unauthorized access or share misleading content. Report suspicious activity using the address below, including the page URL and a brief description."]]
 return <main style={{background:'#fff',color:'#132238',colorScheme:'light',minHeight:'100vh',padding:'2rem 6%'}}>
 <article style={{maxWidth:680,margin:'auto',lineHeight:1.7}}>
  <a href="/">← Wanted.pi</a>
  <a className="float-right underline" href="#en">English</a>
  {sections.map(([title,...paragraphs],i)=><section key={title} id={i?'en':'tr'} lang={i?'en':'tr'} className="my-8">
   <h1 className="text-2xl font-bold text-emerald-800">{title}</h1>
   {paragraphs.map(p=><p className="my-4" key={p}>{p}</p>)}
  </section>)}
  <p>Mustafa Koç · kocmustafa414@gmail.com</p>
  </article>
 </main>
}
