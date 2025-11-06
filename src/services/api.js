import { supabase } from '../lib/supabase';

export const eventService = {
  async getMyEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createEvent(event) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .insert([
        {
          ...event,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateEvent(id, updates) {
    const { data, error } = await supabase
      .from('events')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteEvent(id) {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
  },

  async getSwappableSlots() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        profiles!events_user_id_fkey (
          name
        )
      `)
      .eq('status', 'SWAPPABLE')
      .neq('user_id', user.id)
      .order('start_time', { ascending: true });

    if (error) throw error;

    return (data || []).map((event) => ({
      ...event,
      owner_name: event.profiles?.name || 'Unknown',
    }));
  },
};

export const swapService = {
  async createSwapRequest(mySlotId, theirSlotId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: mySlot, error: mySlotError } = await supabase
      .from('events')
      .select('*')
      .eq('id', mySlotId)
      .single();

    if (mySlotError) throw mySlotError;
    if (mySlot.status !== 'SWAPPABLE') {
      throw new Error('Your slot must be swappable');
    }

    const { data: theirSlot, error: theirSlotError } = await supabase
      .from('events')
      .select('*')
      .eq('id', theirSlotId)
      .single();

    if (theirSlotError) throw theirSlotError;
    if (theirSlot.status !== 'SWAPPABLE') {
      throw new Error('Their slot must be swappable');
    }

    const { data: swapRequest, error: swapError } = await supabase
      .from('swap_requests')
      .insert([
        {
          requester_id: user.id,
          requester_slot_id: mySlotId,
          receiver_id: theirSlot.user_id,
          receiver_slot_id: theirSlotId,
          status: 'PENDING',
        },
      ])
      .select()
      .single();

    if (swapError) throw swapError;

    await Promise.all([
      supabase
        .from('events')
        .update({ status: 'SWAP_PENDING', updated_at: new Date().toISOString() })
        .eq('id', mySlotId),
      supabase
        .from('events')
        .update({ status: 'SWAP_PENDING', updated_at: new Date().toISOString() })
        .eq('id', theirSlotId),
    ]);

    return swapRequest;
  },

  async respondToSwapRequest(requestId, accept) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: swapRequest, error: fetchError } = await supabase
      .from('swap_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError) throw fetchError;
    if (swapRequest.receiver_id !== user.id) {
      throw new Error('Unauthorized');
    }

    if (accept) {
      const { data: requesterSlot } = await supabase
        .from('events')
        .select('*')
        .eq('id', swapRequest.requester_slot_id)
        .single();

      const { data: receiverSlot } = await supabase
        .from('events')
        .select('*')
        .eq('id', swapRequest.receiver_slot_id)
        .single();

      if (!requesterSlot || !receiverSlot) {
        throw new Error('Slots not found');
      }

      await Promise.all([
        supabase
          .from('events')
          .update({
            user_id: receiverSlot.user_id,
            status: 'BUSY',
            updated_at: new Date().toISOString(),
          })
          .eq('id', requesterSlot.id),
        supabase
          .from('events')
          .update({
            user_id: requesterSlot.user_id,
            status: 'BUSY',
            updated_at: new Date().toISOString(),
          })
          .eq('id', receiverSlot.id),
        supabase
          .from('swap_requests')
          .update({ status: 'ACCEPTED', updated_at: new Date().toISOString() })
          .eq('id', requestId),
      ]);
    } else {
      await Promise.all([
        supabase
          .from('events')
          .update({ status: 'SWAPPABLE', updated_at: new Date().toISOString() })
          .eq('id', swapRequest.requester_slot_id),
        supabase
          .from('events')
          .update({ status: 'SWAPPABLE', updated_at: new Date().toISOString() })
          .eq('id', swapRequest.receiver_slot_id),
        supabase
          .from('swap_requests')
          .update({ status: 'REJECTED', updated_at: new Date().toISOString() })
          .eq('id', requestId),
      ]);
    }
  },

  async getMySwapRequests() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: incoming, error: incomingError } = await supabase
      .from('swap_requests')
      .select(`
        *,
        requester:profiles!swap_requests_requester_id_fkey (name),
        requester_slot:events!swap_requests_requester_slot_id_fkey (*),
        receiver_slot:events!swap_requests_receiver_slot_id_fkey (*)
      `)
      .eq('receiver_id', user.id)
      .eq('status', 'PENDING')
      .order('created_at', { ascending: false });

    if (incomingError) throw incomingError;

    const { data: outgoing, error: outgoingError } = await supabase
      .from('swap_requests')
      .select(`
        *,
        receiver:profiles!swap_requests_receiver_id_fkey (name),
        requester_slot:events!swap_requests_requester_slot_id_fkey (*),
        receiver_slot:events!swap_requests_receiver_slot_id_fkey (*)
      `)
      .eq('requester_id', user.id)
      .order('created_at', { ascending: false });

    if (outgoingError) throw outgoingError;

    return {
      incoming: incoming || [],
      outgoing: outgoing || [],
    };
  },
};