
import { useState, useCallback, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  Button,
  DataTable,
  Modal,
  TextField,
  FormLayout,
  Select,
  Badge,
  Grid,
  Text,
  ColorPicker,
  hsbToRgb,
  rgbToHsb,
  rgbString,
  EmptyState,
  Box,
  LegacyStack,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function HomePage() {
  const [timers, setTimers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    startDate: "", 
    startTime: "", 
    endDate: "",
    endTime: "",
    promotionText: "",
    backgroundColor: { hue: 0, saturation: 1, brightness: 1 },
    textColor: { hue: 0, saturation: 0, brightness: 1 },
    timerSize: "Medium",
    position: "Top",
    urgencyNotification: "Color pulse",
    urgencyMinutes: "5"
  });

  const fetchTimers = useCallback(async () => {
    try {
      const response = await fetch('/api/timers');
      const data = await response.json();
      setTimers(data);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchTimers();
  }, [fetchTimers]);

  const handleModalChange = useCallback(() => {
    if(activeModal) {
        setFormData({
            name: "", startDate: "", startTime: "", endDate: "", endTime: "", promotionText: "",
            backgroundColor: { hue: 0, saturation: 1, brightness: 1 },
            textColor: { hue: 0, saturation: 0, brightness: 1 },
            timerSize: "Medium", position: "Top", urgencyNotification: "Color pulse", urgencyMinutes: "5"
        });
    }
    setActiveModal(!activeModal);
  }, [activeModal]);

  const handleCreateTimer = async () => {
    setLoading(true);
    
    const startDateTime = new Date(`${formData.startDate}T${formData.startTime || '00:00'}`);
    const endDateTime = new Date(`${formData.endDate}T${formData.endTime || '23:59'}`);

    const payload = {
        name: formData.name,
        startDate: startDateTime,
        endDate: endDateTime,
        promotionText: formData.promotionText,
        backgroundColor: hsbToRgbString(formData.backgroundColor),
        textColor: hsbToRgbString(formData.textColor),
        timerSize: formData.timerSize,
        position: formData.position,
        urgencyNotification: formData.urgencyNotification,
        urgencyMinutes: parseInt(formData.urgencyMinutes) || 5
    };

    try {
        await fetch('/api/timers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        setActiveModal(false);
        fetchTimers();
        setFormData({
            name: "", startDate: "", startTime: "", endDate: "", endTime: "", promotionText: "",
            backgroundColor: { hue: 0, saturation: 1, brightness: 1 },
            textColor: { hue: 0, saturation: 0, brightness: 1 },
            timerSize: "Medium", position: "Top", urgencyNotification: "Color pulse", urgencyMinutes: "5"
        });
    } catch (err) {
        console.log(err);
    } finally {
        setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(!confirm("Are you sure you want to delete this timer?")) return;
    try {
        await fetch(`/api/timers/${id}`, { method: 'DELETE' });
        fetchTimers();
    } catch (e) { }
  }

  const hsbToRgbString = (hsb) => {
    const rgb = hsbToRgb(hsb);
    return `rgb(${rgb.red}, ${rgb.green}, ${rgb.blue})`;
  }

  const filteredTimers = timers.filter(t => 
    t.name?.toLowerCase().includes(searchValue.toLowerCase()) || 
    t.promotionText?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const rows = filteredTimers.map(timer => [
    <Text variant="bodyMd" fontWeight="bold">{timer.name || 'Untitled'}</Text>,
    timer.promotionText,
    new Date(timer.startDate).toLocaleDateString(),
    new Date(timer.endDate).toLocaleDateString(),
    <Badge user_status={timer.isActive ? 'active' : 'inactive'}>{timer.isActive ? 'Active' : 'Inactive'}</Badge>,
    <Button destructive onClick={() => handleDelete(timer._id)}>Delete</Button>
  ]);

  return (
    <Page fullWidth>
      <TitleBar title="Countdown Timer Manager" primaryAction={{
        content: "Create timer",
        onAction: handleModalChange
      }} />
      
      <Layout>
        <Layout.Section>
          <Card padding="0">
            <Box padding="400">
                <LegacyStack distribution="equalSpacing" alignment="center">
                    <div style={{width: '300px'}}>
                        <TextField 
                            prefix={<p>🔎</p>}
                            placeholder="Search timers" 
                            value={searchValue} 
                            onChange={setSearchValue} 
                            autoComplete="off"
                        />
                    </div>
                    <Button onClick={handleModalChange}>+</Button>
                </LegacyStack>
            </Box>
            
            {filteredTimers.length === 0 ? (
                <EmptyState
                    heading="No timers found"
                    action={{ content: 'Create timer', onAction: handleModalChange }}
                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                    <p>Create a countdown timer to promote your sales.</p>
                </EmptyState>
            ) : (
                <DataTable
                    columnContentTypes={['text', 'text', 'text', 'text', 'text', 'text']}
                    headings={['Timer Name', 'Promotion', 'Start Date', 'End Date', 'Status', 'Actions']}
                    rows={rows}
                />
            )}
          </Card>
        </Layout.Section>
      </Layout>

      <Modal
        open={activeModal}
        onClose={handleModalChange}
        title="Create New Timer"
        primaryAction={{
          content: 'Create timer',
          onAction: handleCreateTimer,
          loading: loading
        }}
        secondaryActions={[
          {
            content: 'Cancel',
            onAction: handleModalChange,
          },
        ]}
        large
      >
        <Modal.Section>
          <FormLayout>
            <TextField
              label={<span>Timer name <span style={{color: 'red'}}>*</span></span>}
              value={formData.name}
              onChange={(val) => setFormData({...formData, name: val})}
              placeholder="Enter timer name"
              autoComplete="off"
            />
            
            <FormLayout.Group>
                <TextField
                    label="Start date"
                    type="date"
                    value={formData.startDate}
                    onChange={(val) => setFormData({...formData, startDate: val})}
                    autoComplete="off"
                />
                <TextField
                    label="Start time"
                    type="time"
                    value={formData.startTime}
                    onChange={(val) => setFormData({...formData, startTime: val})}
                    autoComplete="off"
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    label="End date"
                    type="date"
                    value={formData.endDate}
                    onChange={(val) => setFormData({...formData, endDate: val})}
                    autoComplete="off"
                />
                <TextField
                    label="End time"
                    type="time"
                    value={formData.endTime}
                    onChange={(val) => setFormData({...formData, endTime: val})}
                    autoComplete="off"
                />
            </FormLayout.Group>

            <TextField
                label="Promotion description"
                value={formData.promotionText}
                onChange={(val) => setFormData({...formData, promotionText: val})}
                placeholder="Enter promotion details"
                multiline={4}
                autoComplete="off"
            />

            <Grid>
               <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                  <div style={{marginBottom: '10px'}}>
                    <Text>Background Color</Text>
                    <div style={{marginTop: '5px'}}>
                        <ColorPicker onChange={(val) => setFormData({...formData, backgroundColor: val})} color={formData.backgroundColor} allowAlpha />
                    </div>
                  </div>
               </Grid.Cell>
               <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                   <div style={{marginBottom: '10px'}}>
                    <Text>Text Color</Text>
                     <div style={{marginTop: '5px'}}>
                        <ColorPicker onChange={(val) => setFormData({...formData, textColor: val})} color={formData.textColor} allowAlpha />
                     </div>
                  </div>
               </Grid.Cell>
            </Grid>

            <FormLayout.Group>
                <Select
                    label="Timer size"
                    options={['Small', 'Medium', 'Large']}
                    value={formData.timerSize}
                    onChange={(val) => setFormData({...formData, timerSize: val})}
                />
                <Select
                    label="Timer position"
                    options={['Top', 'Bottom', 'Below Add to Cart']}
                    value={formData.position}
                    onChange={(val) => setFormData({...formData, position: val})}
                />
            </FormLayout.Group>

            <Select
                label="Urgency notification"
                options={['Color pulse', 'Notification banner', 'None']}
                value={formData.urgencyNotification}
                onChange={(val) => setFormData({...formData, urgencyNotification: val})}
            />

          </FormLayout>
        </Modal.Section>
      </Modal>
    </Page>
  );
}