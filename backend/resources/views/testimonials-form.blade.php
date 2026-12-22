{{-- Testimonial Form View --}}
<div className="max-w-2xl mx-auto">
    <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-xl max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-fx-navy text-center mb-6">Share Your ICOLINK Story</h2>
        
        <form id="testimonialForm" className="space-y-4">
            <div>
                <label className="block text-fx-navy mb-2">Your Name</label>
                <input 
                    type="text" 
                    name="name" 
                    required
                    className="w-full px-4 py-3 rounded border border-lv-line focus:outline-none focus:border-lv-blue transition-colors"
                    placeholder="Your name"
                />
            </div>
            
            <div>
                <label className="block text-fx-navy mb-2">Phone Number</label>
                <input 
                    type="tel" 
                    name="phone" 
                    required
                    className="w-full px-4 py-3 rounded border border-lv-line focus:outline-none focus:border-lv-blue transition-colors"
                    placeholder="+254700123456"
                />
            </div>
            
            <div>
                <label className="block text-fx-navy mb-2">Email (optional)</label>
                <input 
                    type="email" 
                    name="email" 
                    className="w-full px-4 py-3 rounded border border-lv-line focus:outline-none focus:border-lv-blue transition-colors"
                    placeholder="your@email.com"
                />
            </div>
            
            <div>
                <label className="block text-fx-navy mb-2">Your Story</label>
                <textarea 
                    name="message" 
                    rows="4" 
                    required
                    className="w-full px-4 py-3 rounded border border-lv-line focus:outline-none focus:border-lv-blue transition-colors resize-none"
                    placeholder="Tell us about your ICOLINK experience..."
                ></textarea>
            </div>
            
            <div className="flex justify-center">
                <button 
                    type="submit" 
                    className="bg-hp-green text-white px-8 py-3 rounded uppercase text-sm font-medium hover:bg-hp-dark-green transition-colors">
                    Submit Story
                </button>
            </div>
        </form>
        
        <div id="formStatus" className="mt-6 text-center hidden"></div>
    </div>
</div>

<script>
document.getElementById('testimonialForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const statusDiv = document.getElementById('formStatus');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusDiv.className = 'mt-6 text-center text-fx-navy';
    statusDiv.innerHTML = '<span class="animate-spin mr-2 inline-block"></span>Submitting your story...';
    
    const formData = {
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        email: form.email.value.trim() || null,
        message: form.message.value.trim(),
        source: 'testimonial'
    };
    
    try {
        const response = await fetch('https://icolinktechnologiesltd.co.ke/api/v1/public/service-requests', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            statusDiv.className = 'mt-6 text-center text-green-600';
            statusDiv.innerHTML = `<svg class="w-5 h-5 mr-2 inline-block text-green-600" fill="none" stroke="currentColor"><circle class="opacity-25" cx="12" cy="12" r="10"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8Va8 8 0 01-8 8Z"/></svg>Thank you! Your story will be reviewed and may be featured on our website.`;
            
            form.reset();
        } else {
            statusDiv.className = 'mt-6 text-center text-red-600';
            statusDiv.innerHTML = `<svg class="w-5 h-5 mr-2 inline-block text-red-600" fill="none" stroke="currentError"><circle class="opacity-25" cx="12" cy="12" r="10"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8Va8 8 0 01-8 8Z"/></svg>Error submitting. Please try again.`;
        }
    } catch (error) {
        statusDiv.className = 'mt-6 text-center text-red-600';
        statusDiv.innerHTML = '<svg class="w-5 h-5 mr-2 inline-block text-red-600" fill="none" stroke="current"><circle class="opacity-25" cx="12" cy="12" r="10"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8Va8 8 0 01-8 8Z"/></svg>Network error. Please check your connection and try again.';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});
</script>